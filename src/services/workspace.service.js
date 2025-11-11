import prisma from '../config/database.js';
import { ApiError } from '../utils/apiError.js';

export const workspaceService = {
  async createWorkspace(userId, { name, description, icon }) {
    const workspace = await prisma.workspace.create({
      data: {
        name,
        description,
        icon,
        members: {
          create: {
            userId,
            role: 'OWNER'
          }
        }
      },
      include: {
        members: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                avatar: true
              }
            }
          }
        }
      }
    });
    
    return workspace;
  },
  
  async getWorkspaces(userId) {
    const workspaces = await prisma.workspace.findMany({
      where: {
        members: {
          some: {
            userId
          }
        }
      },
      include: {
        members: {
          where: {
            userId
          },
          select: {
            role: true
          }
        },
        _count: {
          select: {
            pages: true,
            members: true
          }
        }
      },
      orderBy: {
        updatedAt: 'desc'
      }
    });
    
    return workspaces.map(workspace => ({
      ...workspace,
      role: workspace.members[0]?.role,
      members: undefined
    }));
  },
  
  async getWorkspaceById(workspaceId, userId) {
    const workspace = await prisma.workspace.findFirst({
      where: {
        id: workspaceId,
        members: {
          some: {
            userId
          }
        }
      },
      include: {
        members: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                avatar: true
              }
            }
          },
          orderBy: {
            joinedAt: 'asc'
          }
        },
        pages: {
          where: {
            parentId: null,
            isArchived: false
          },
          orderBy: {
            position: 'asc'
          },
          select: {
            id: true,
            title: true,
            icon: true,
            createdAt: true,
            updatedAt: true
          }
        }
      }
    });
    
    if (!workspace) {
      throw new ApiError(404, 'Workspace not found');
    }
    
    return workspace;
  },
  
  async updateWorkspace(workspaceId, userId, data) {
    // Check permissions
    const member = await prisma.workspaceMember.findFirst({
      where: {
        workspaceId,
        userId,
        role: {
          in: ['OWNER', 'ADMIN']
        }
      }
    });
    
    if (!member) {
      throw new ApiError(403, 'Insufficient permissions');
    }
    
    const workspace = await prisma.workspace.update({
      where: { id: workspaceId },
      data: {
        ...(data.name && { name: data.name }),
        ...(data.description !== undefined && { description: data.description }),
        ...(data.icon !== undefined && { icon: data.icon })
      }
    });
    
    return workspace;
  },
  
  async deleteWorkspace(workspaceId, userId) {
    // Only owner can delete
    const member = await prisma.workspaceMember.findFirst({
      where: {
        workspaceId,
        userId,
        role: 'OWNER'
      }
    });
    
    if (!member) {
      throw new ApiError(403, 'Only workspace owner can delete the workspace');
    }
    
    await prisma.workspace.delete({
      where: { id: workspaceId }
    });
    
    return { message: 'Workspace deleted successfully' };
  },
  
  async addMember(workspaceId, userId, { email, role = 'MEMBER' }) {
    // Check if requester has permission
    const requester = await prisma.workspaceMember.findFirst({
      where: {
        workspaceId,
        userId,
        role: {
          in: ['OWNER', 'ADMIN']
        }
      }
    });
    
    if (!requester) {
      throw new ApiError(403, 'Insufficient permissions');
    }
    
    // Find user to add
    const userToAdd = await prisma.user.findUnique({
      where: { email }
    });
    
    if (!userToAdd) {
      throw new ApiError(404, 'User not found');
    }
    
    // Check if already a member
    const existingMember = await prisma.workspaceMember.findFirst({
      where: {
        workspaceId,
        userId: userToAdd.id
      }
    });
    
    if (existingMember) {
      throw new ApiError(409, 'User is already a member');
    }
    
    const member = await prisma.workspaceMember.create({
      data: {
        workspaceId,
        userId: userToAdd.id,
        role
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true
          }
        }
      }
    });
    
    return member;
  },
  
  async updateMemberRole(workspaceId, userId, memberId, role) {
    // Check if requester is owner
    const requester = await prisma.workspaceMember.findFirst({
      where: {
        workspaceId,
        userId,
        role: 'OWNER'
      }
    });
    
    if (!requester) {
      throw new ApiError(403, 'Only workspace owner can change roles');
    }
    
    const member = await prisma.workspaceMember.update({
      where: { id: memberId },
      data: { role },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true
          }
        }
      }
    });
    
    return member;
  },
  
  async removeMember(workspaceId, userId, memberId) {
    // Check permissions
    const requester = await prisma.workspaceMember.findFirst({
      where: {
        workspaceId,
        userId,
        role: {
          in: ['OWNER', 'ADMIN']
        }
      }
    });
    
    if (!requester) {
      throw new ApiError(403, 'Insufficient permissions');
    }
    
    // Can't remove owner
    const memberToRemove = await prisma.workspaceMember.findUnique({
      where: { id: memberId }
    });
    
    if (memberToRemove?.role === 'OWNER') {
      throw new ApiError(403, 'Cannot remove workspace owner');
    }
    
    await prisma.workspaceMember.delete({
      where: { id: memberId }
    });
    
    return { message: 'Member removed successfully' };
  }
};
