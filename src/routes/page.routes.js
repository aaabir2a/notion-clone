import express from "express";
import {
  createPage,
  getPages,
  getPage,
  updatePage,
  deletePage,
  restorePage,
  duplicatePage,
} from "../controllers/page.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validation.middleware.js";
import { pageSchema } from "../utils/validators.js";

const router = express.Router();

// All routes require authentication
router.use(authenticate);

router.post("/", validate(pageSchema), createPage);
router.get("/", getPages);
router.get("/:id", getPage);
router.patch("/:id", updatePage);
router.delete("/:id", deletePage);
router.post("/:id/restore", restorePage);
router.post("/:id/duplicate", duplicatePage);

export default router;
