// src/services/comment.service.js
import prisma from "../config/database.js";
import { ApiError } from "../utils/apiError.js";

export const commentService = {
  async createComment(userId, { pageId, content }) {
    // Check page access
    const page = await prisma.page.findUnique({
      where: { id: pageId },
      include: {
        workspace: {
          include: {
            members: { where: { userId } },
          },
        },
      },
    });

    if (!page || !page.workspace.members.length) {
      throw new ApiError(403, "Access denied");
    }

    // Create comment
    const comment = await prisma.comment.create({
      data: {
        content,
        pageId,
        authorId: userId,
      },
      include: {
        author: {
          select: { id: true, name: true, avatar: true },
        },
      },
    });

    return comment;
  },

  async getComments(pageId, userId) {
    // Verify access first
    const page = await prisma.page.findUnique({
      where: { id: pageId },
      include: {
        workspace: {
          include: {
            members: { where: { userId } },
          },
        },
      },
    });

    if (!page || !page.workspace.members.length) {
      throw new ApiError(403, "Access denied");
    }

    const comments = await prisma.comment.findMany({
      where: { pageId },
      include: {
        author: {
          select: { id: true, name: true, avatar: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return comments;
  },

  async resolveComment(commentId, userId) {
    const comment = await prisma.comment.findUnique({
      where: { id: commentId },
      include: {
        page: {
          include: {
            workspace: {
              include: {
                members: { where: { userId } },
              },
            },
          },
        },
      },
    });

    if (!comment || !comment.page.workspace.members.length) {
      throw new ApiError(403, "Access denied");
    }

    return prisma.comment.update({
      where: { id: commentId },
      data: { resolved: true },
    });
  },
};
