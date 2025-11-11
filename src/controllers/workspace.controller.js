import { workspaceService } from "../services/workspace.service.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const createWorkspace = asyncHandler(async (req, res) => {
  const { name, description, icon } = req.body;
  const workspace = await workspaceService.createWorkspace(req.user.id, {
    name,
    description,
    icon,
  });

  return ApiResponse.created(
    res,
    { workspace },
    "Workspace created successfully"
  );
});

export const getWorkspaces = asyncHandler(async (req, res) => {
  const workspaces = await workspaceService.getWorkspaces(req.user.id);
  return ApiResponse.success(res, { workspaces });
});

export const getWorkspace = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const workspace = await workspaceService.getWorkspaceById(id, req.user.id);
  return ApiResponse.success(res, { workspace });
});

export const updateWorkspace = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const workspace = await workspaceService.updateWorkspace(
    id,
    req.user.id,
    req.body
  );
  return ApiResponse.success(
    res,
    { workspace },
    "Workspace updated successfully"
  );
});

export const deleteWorkspace = asyncHandler(async (req, res) => {
  const { id } = req.params;
  await workspaceService.deleteWorkspace(id, req.user.id);
  return ApiResponse.success(res, null, "Workspace deleted successfully");
});

export const addMember = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { email, role } = req.body;

  const member = await workspaceService.addMember(id, req.user.id, {
    email,
    role,
  });

  return ApiResponse.created(res, { member }, "Member added successfully");
});

export const updateMemberRole = asyncHandler(async (req, res) => {
  const { id, memberId } = req.params;
  const { role } = req.body;

  const member = await workspaceService.updateMemberRole(
    id,
    req.user.id,
    memberId,
    role
  );

  return ApiResponse.success(
    res,
    { member },
    "Member role updated successfully"
  );
});

export const removeMember = asyncHandler(async (req, res) => {
  const { id, memberId } = req.params;

  await workspaceService.removeMember(id, req.user.id, memberId);

  return ApiResponse.success(res, null, "Member removed successfully");
});
