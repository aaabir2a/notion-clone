import { pageService } from "../services/page.service.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const createPage = asyncHandler(async (req, res) => {
  const { workspaceId, title, parentId, icon, coverImage } = req.body;

  const page = await pageService.createPage(req.user.id, {
    workspaceId,
    title,
    parentId,
    icon,
    coverImage,
  });

  return ApiResponse.created(res, { page }, "Page created successfully");
});

export const getPages = asyncHandler(async (req, res) => {
  const { workspaceId } = req.query;

  const pages = await pageService.getPages(workspaceId, req.user.id);

  return ApiResponse.success(res, { pages });
});

export const getPage = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const page = await pageService.getPageById(id, req.user.id);

  // Make sure page includes author
  console.log("Page data:", page); // Debug log

  return ApiResponse.success(res, { page });
});

export const updatePage = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const page = await pageService.updatePage(id, req.user.id, req.body);

  return ApiResponse.success(res, { page }, "Page updated successfully");
});

export const deletePage = asyncHandler(async (req, res) => {
  const { id } = req.params;

  await pageService.deletePage(id, req.user.id);

  return ApiResponse.success(res, null, "Page deleted successfully");
});

export const restorePage = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const page = await pageService.restorePage(id, req.user.id);

  return ApiResponse.success(res, { page }, "Page restored successfully");
});

export const duplicatePage = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const page = await pageService.duplicatePage(id, req.user.id);

  return ApiResponse.created(res, { page }, "Page duplicated successfully");
});
