import prisma from '../config/database.js';
import { ApiError } from '../utils/apiError.js';

export const blockService = {
  async createBlock(userId, { pageId, type, content, position, parentId }) {
    // Verify page access
    const page = await prisma.page.findUnique({
      where: { id: pageId },
      include: {
        workspace: {
          include: {
            members: {
              where: { userId }
            }
          }
        }
      }
    });
    
    if (!page || !page.workspace.members.length) {
      throw new ApiError(403, 'Access denied to this page');
    }
    
    const block = await prisma.block.create({
      data: {
        type,
        content,
        position,
        parentId,
        pageId,
        authorId: userId
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            avatar: true
          }
        }
      }
    });
    
    return block;
  },
  
  async getBlocks(pageId, userId) {
    // Verify access
    const page = await prisma.page.findUnique({
      where: { id: pageId },
      include: {
        workspace: {
          include: {
            members: {
              where: { userId }
            }
          }
        }
      }
    });
    
    if (!page || !page.workspace.members.length) {
      throw new ApiError(403, 'Access denied to this page');
    }
    
    const blocks = await prisma.block.findMany({
      where: { pageId },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            avatar: true
          }
        },
        children: {
          orderBy: {
            position: 'asc'
          }
        }
      },
      orderBy: [
        { parentId: 'asc' },
        { position: 'asc' }
      ]
    });
    
    return blocks;
  },
  
  async getBlockById(blockId, userId) {
    const block = await prisma.block.findUnique({
      where: { id: blockId },
      include: {
        page: {
          include: {
            workspace: {
              include: {
                members: {
                  where: { userId }
                }
              }
            }
          }
        },
        author: {
          select: {
            id: true,
            name: true,
            avatar: true
          }
        }
      }
    });
    
    if (!block) {
      throw new ApiError(404, 'Block not found');
    }
    
    if (!block.page.workspace.members.length) {
      throw new ApiError(403, 'Access denied to this block');
    }
    
    return block;
  },
  
  async updateBlock(blockId, userId, data) {
    // Check access
    const block = await prisma.block.findUnique({
      where: { id: blockId },
      include: {
        page: {
          include: {
            workspace: {
              include: {
                members: {
                  where: { userId }
                }
              }
            }
          }
        }
      }
    });
    
    if (!block || !block.page.workspace.members.length) {
      throw new ApiError(403, 'Access denied to this block');
    }
    
    const updatedBlock = await prisma.block.update({
      where: { id: blockId },
      data: {
        ...(data.type && { type: data.type }),
        ...(data.content !== undefined && { content: data.content }),
        ...(data.position !== undefined && { position: data.position }),
        ...(data.parentId !== undefined && { parentId: data.parentId })
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            avatar: true
          }
        }
      }
    });
    
    return updatedBlock;
  },
  
  async deleteBlock(blockId, userId) {
    // Check access
    const block = await prisma.block.findUnique({
      where: { id: blockId },
      include: {
        page: {
          include: {
            workspace: {
              include: {
                members: {
                  where: { userId }
                }
              }
            }
          }
        }
      }
    });
    
    if (!block || !block.page.workspace.members.length) {
      throw new ApiError(403, 'Access denied to this block');
    }
    
    await prisma.block.delete({
      where: { id: blockId }
    });
    
    return { message: 'Block deleted successfully' };
  },
  
  async bulkUpdateBlocks(pageId, userId, updates) {
    // Verify access
    const page = await prisma.page.findUnique({
      where: { id: pageId },
      include: {
        workspace: {
          include: {
            members: {
              where: { userId }
            }
          }
        }
      }
    });
    
    if (!page || !page.workspace.members.length) {
      throw new ApiError(403, 'Access denied to this page');
    }
    
    // Update blocks in transaction
    const results = await prisma.$transaction(
      updates.map(update =>
        prisma.block.update({
          where: { id: update.id },
          data: {
            ...(update.position !== undefined && { position: update.position }),
            ...(update.content !== undefined && { content: update.content }),
            ...(update.type && { type: update.type })
          }
        })
      )
    );
    
    return results;
  }
};
