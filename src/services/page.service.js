import prisma from "../config/database.js";
import { ApiError } from "../utils/apiError.js";

export const pageService = {
  async createPage(userId, { workspaceId, title, parentId, icon, coverImage }) {
    // Verify workspace access
    const member = await prisma.workspaceMember.findFirst({
      where: { workspaceId, userId },
    });

    if (!member) {
      throw new ApiError(403, "Access denied to workspace");
    }

    // Get position for new page
    const lastPage = await prisma.page.findFirst({
      where: { workspaceId, parentId: parentId || null },
      orderBy: { position: "desc" },
    });

    const position = (lastPage?.position || 0) + 1;

    const page = await prisma.page.create({
      data: {
        title,
        icon,
        coverImage,
        parentId,
        position,
        workspaceId,
        authorId: userId,
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true,
          },
        },
      },
    });

    return page;
  },

  async getPages(workspaceId, userId) {
    // Verify access
    const member = await prisma.workspaceMember.findFirst({
      where: { workspaceId, userId },
    });

    if (!member) {
      throw new ApiError(403, "Access denied to workspace");
    }

    const pages = await prisma.page.findMany({
      where: {
        workspaceId,
        isArchived: false,
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
        children: {
          select: {
            id: true,
            title: true,
            icon: true,
          },
          orderBy: {
            position: "asc",
          },
        },
      },
      orderBy: [{ parentId: "asc" }, { position: "asc" }],
    });

    return pages;
  },

  async getPageById(pageId, userId) {
    const page = await prisma.page.findUnique({
      where: { id: pageId },
      include: {
        workspace: {
          include: {
            members: {
              where: { userId },
              select: { role: true },
            },
          },
        },
        author: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true,
          },
        },
        children: {
          where: { isArchived: false },
          select: {
            id: true,
            title: true,
            icon: true,
            position: true,
          },
          orderBy: {
            position: "asc",
          },
        },
        blocks: {
          orderBy: {
            position: "asc",
          },
          include: {
            author: {
              select: {
                id: true,
                name: true,
                avatar: true,
              },
            },
          },
        },
      },
    });

    if (!page) {
      throw new ApiError(404, "Page not found");
    }

    // Check access
    if (!page.workspace.members.length) {
      throw new ApiError(403, "Access denied to this page");
    }

    return page;
  },

  async updatePage(pageId, userId, data) {
    // Check access
    const page = await prisma.page.findUnique({
      where: { id: pageId },
      include: {
        workspace: {
          include: {
            members: {
              where: { userId },
            },
          },
        },
      },
    });

    if (!page || !page.workspace.members.length) {
      throw new ApiError(403, "Access denied to this page");
    }

    const updatedPage = await prisma.page.update({
      where: { id: pageId },
      data: {
        ...(data.title !== undefined && { title: data.title }),
        ...(data.icon !== undefined && { icon: data.icon }),
        ...(data.coverImage !== undefined && { coverImage: data.coverImage }),
        ...(data.isPublished !== undefined && {
          isPublished: data.isPublished,
        }),
        ...(data.parentId !== undefined && { parentId: data.parentId }),
        ...(data.position !== undefined && { position: data.position }),
      },
    });

    return updatedPage;
  },

  async deletePage(pageId, userId) {
    // Check access
    const page = await prisma.page.findUnique({
      where: { id: pageId },
      include: {
        workspace: {
          include: {
            members: {
              where: { userId, role: { in: ["OWNER", "ADMIN", "MEMBER"] } },
            },
          },
        },
      },
    });

    if (!page || !page.workspace.members.length) {
      throw new ApiError(403, "Access denied to this page");
    }

    // Soft delete (archive)
    await prisma.page.update({
      where: { id: pageId },
      data: { isArchived: true },
    });

    return { message: "Page archived successfully" };
  },

  async restorePage(pageId, userId) {
    const page = await prisma.page.findUnique({
      where: { id: pageId },
      include: {
        workspace: {
          include: {
            members: {
              where: { userId },
            },
          },
        },
      },
    });

    if (!page || !page.workspace.members.length) {
      throw new ApiError(403, "Access denied to this page");
    }

    const restoredPage = await prisma.page.update({
      where: { id: pageId },
      data: { isArchived: false },
    });

    return restoredPage;
  },

  async duplicatePage(pageId, userId) {
    const originalPage = await prisma.page.findUnique({
      where: { id: pageId },
      include: {
        workspace: {
          include: {
            members: {
              where: { userId },
            },
          },
        },
        blocks: true,
      },
    });

    if (!originalPage || !originalPage.workspace.members.length) {
      throw new ApiError(403, "Access denied to this page");
    }

    // Get new position for duplicated page
    const lastPage = await prisma.page.findFirst({
      where: {
        workspaceId: originalPage.workspaceId,
        parentId: originalPage.parentId,
      },
      orderBy: { position: "desc" },
    });

    const newPosition = (lastPage?.position || 0) + 1;

    // Create duplicate page
    const duplicatedPage = await prisma.page.create({
      data: {
        title: `${originalPage.title} (Copy)`,
        icon: originalPage.icon,
        coverImage: originalPage.coverImage,
        parentId: originalPage.parentId,
        position: newPosition,
        workspaceId: originalPage.workspaceId,
        authorId: userId,
      },
    });

    // Duplicate page blocks
    if (originalPage.blocks.length > 0) {
      await prisma.block.createMany({
        data: originalPage.blocks.map((block) => ({
          type: block.type,
          content: block.content,
          position: block.position,
          pageId: duplicatedPage.id,
          authorId: userId,
        })),
      });
    }

    return duplicatedPage;
  },

  // Optional helper for drag/drop reordering of pages
  async reorderPages(workspaceId, userId, orderedPageIds) {
    const member = await prisma.workspaceMember.findFirst({
      where: { workspaceId, userId },
    });

    if (!member) {
      throw new ApiError(403, "Access denied to workspace");
    }

    await Promise.all(
      orderedPageIds.map((id, index) =>
        prisma.page.update({
          where: { id },
          data: { position: index + 1 },
        })
      )
    );

    return { message: "Pages reordered successfully" };
  },
};
