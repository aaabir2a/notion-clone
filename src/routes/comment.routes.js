// src/routes/comment.routes.js
import express from "express";
import {
  createComment,
  getComments,
  resolveComment,
} from "../controllers/comment.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validation.middleware.js";
import { commentSchema } from "../utils/validators.js";

const router = express.Router();

router.use(authenticate); // All routes need auth

router.post("/", validate(commentSchema), createComment);
router.get("/", getComments); // GET /comments?pageId=xxx
router.patch("/:id/resolve", resolveComment);

export default router;
