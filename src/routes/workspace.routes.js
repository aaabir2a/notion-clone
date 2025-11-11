import express from "express";
import {
  createWorkspace,
  getWorkspaces,
  getWorkspace,
  updateWorkspace,
  deleteWorkspace,
  addMember,
  updateMemberRole,
  removeMember,
} from "../controllers/workspace.controller.js";
import {
  authenticate,
  checkWorkspaceAccess,
  checkWorkspaceRole,
} from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validation.middleware.js";
import { workspaceSchema } from "../utils/validators.js";

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Workspace CRUD
router.post("/", validate(workspaceSchema), createWorkspace);
router.get("/", getWorkspaces);
router.get("/:id", checkWorkspaceAccess, getWorkspace);
router.patch(
  "/:id",
  checkWorkspaceAccess,
  checkWorkspaceRole(["OWNER", "ADMIN"]),
  updateWorkspace
);
router.delete(
  "/:id",
  checkWorkspaceAccess,
  checkWorkspaceRole(["OWNER"]),
  deleteWorkspace
);

// Member management
router.post(
  "/:id/members",
  checkWorkspaceAccess,
  checkWorkspaceRole(["OWNER", "ADMIN"]),
  addMember
);
router.patch(
  "/:id/members/:memberId",
  checkWorkspaceAccess,
  checkWorkspaceRole(["OWNER"]),
  updateMemberRole
);
router.delete(
  "/:id/members/:memberId",
  checkWorkspaceAccess,
  checkWorkspaceRole(["OWNER", "ADMIN"]),
  removeMember
);

export default router;
