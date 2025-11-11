import { blockService } from '../services/block.service.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const createBlock = asyncHandler(async (req, res) => {
  const { pageId, type, content, position, parentId } = req.body;
  
  const block = await blockService.createBlock(req.user.id, {
    pageId,
    type,
    content,
    position,
    parentId
  });
  
  return ApiResponse.created(res, { block }, 'Block created successfully');
});

export const getBlocks = asyncHandler(async (req, res) => {
  const { pageId } = req.query;
  
  const blocks = await blockService.getBlocks(pageId, req.user.id);
  
  return ApiResponse.success(res, { blocks });
});

export const getBlock = asyncHandler(async (req, res) => {
  const { id } = req.params;
  
  const block = await blockService.getBlockById(id, req.user.id);
  
  return ApiResponse.success(res, { block });
});

export const updateBlock = asyncHandler(async (req, res) => {
  const { id } = req.params;
  
  const block = await blockService.updateBlock(id, req.user.id, req.body);
  
  return ApiResponse.success(res, { block }, 'Block updated successfully');
});

export const deleteBlock = asyncHandler(async (req, res) => {
  const { id } = req.params;
  
  await blockService.deleteBlock(id, req.user.id);
  
  return ApiResponse.success(res, null, 'Block deleted successfully');
});

export const bulkUpdateBlocks = asyncHandler(async (req, res) => {
  const { pageId, updates } = req.body;
  
  const blocks = await blockService.bulkUpdateBlocks(pageId, req.user.id, updates);
  
  return ApiResponse.success(res, { blocks }, 'Blocks updated successfully');
});
