import express from "express";
import {
  createBlock,
  getBlocks,
  getBlock,
  updateBlock,
  deleteBlock,
  bulkUpdateBlocks,
} from "../controllers/block.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validation.middleware.js";
import { blockSchema } from "../utils/validators.js";

const router = express.Router();

// All routes require authentication
router.use(authenticate);

router.post("/", validate(blockSchema), createBlock);
router.post("/bulk-update", bulkUpdateBlocks);
router.get("/", getBlocks);
router.get("/:id", getBlock);
router.patch("/:id", updateBlock);
router.delete("/:id", deleteBlock);

export default router;
