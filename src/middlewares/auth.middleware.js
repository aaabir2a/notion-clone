import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { verifyAccessToken } from "../utils/jwt.js";
import prisma from "../config/database.js";

export const authenticate = asyncHandler(async (req, res, next) => {
  const token = req.headers.authorization?.replace("Bearer ", "");

  if (!token) {
    throw new ApiError(401, "Authentication required");
  }

  try {
    const decoded = verifyAccessToken(token);

    // Get user from database
    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: {
        id: true,
        email: true,
        name: true,
        avatar: true,
      },
    });

    if (!user) {
      throw new ApiError(401, "User not found");
    }

    req.user = user;
    next();
  } catch (error) {
    throw new ApiError(401, "Invalid or expired token");
  }
});

// Check workspace access
export const checkWorkspaceAccess = asyncHandler(async (req, res, next) => {
  const { workspaceId } = req.params;
  const userId = req.user.id;

  const member = await prisma.workspaceMember.findFirst({
    where: {
      workspaceId,
      userId,
    },
  });

  if (!member) {
    throw new ApiError(403, "Access denied to this workspace");
  }

  req.workspaceMember = member;
  next();
});

// Check workspace role
export const checkWorkspaceRole = (roles = []) => {
  return asyncHandler(async (req, res, next) => {
    if (!req.workspaceMember) {
      throw new ApiError(403, "Workspace access not verified");
    }

    if (!roles.includes(req.workspaceMember.role)) {
      throw new ApiError(403, "Insufficient permissions");
    }

    next();
  });
};
