// src/routes/index.js
import express from "express";
import authRoutes from "./auth.routes.js";
import workspaceRoutes from "./workspace.routes.js";
import pageRoutes from "./page.routes.js";
import blockRoutes from "./block.routes.js";

const router = express.Router();

router.use("/auth", authRoutes);
router.use("/workspaces", workspaceRoutes);
router.use("/pages", pageRoutes);
router.use("/blocks", blockRoutes);

export default router;
