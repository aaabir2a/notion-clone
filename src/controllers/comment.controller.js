// src/controllers/comment.controller.js
import { commentService } from "../services/comment.service.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const createComment = asyncHandler(async (req, res) => {
  const { pageId, content } = req.body;

  const comment = await commentService.createComment(req.user.id, {
    pageId,
    content,
  });

  return ApiResponse.created(res, { comment }, "Comment created");
});

export const getComments = asyncHandler(async (req, res) => {
  const { pageId } = req.query;

  const comments = await commentService.getComments(pageId, req.user.id);

  return ApiResponse.success(res, { comments });
});

export const resolveComment = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const comment = await commentService.resolveComment(id, req.user.id);

  return ApiResponse.success(res, { comment }, "Comment resolved");
});
