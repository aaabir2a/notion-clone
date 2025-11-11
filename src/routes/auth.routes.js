// src/routes/auth.routes.js
import express from "express";
import {
  register,
  login,
  logout,
  refreshToken,
  getMe,
} from "../controllers/auth.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validation.middleware.js";
import { registerSchema, loginSchema } from "../utils/validators.js";
import { rateLimiter } from "../middlewares/rateLimit.middleware.js";

const router = express.Router();

router.post(
  "/register",
  rateLimiter(5, 15 * 60 * 1000), // 5 requests per 15 minutes
  validate(registerSchema),
  register
);

router.post(
  "/login",
  rateLimiter(10, 15 * 60 * 1000),
  validate(loginSchema),
  login
);

router.post("/logout", authenticate, logout);
router.post("/refresh", refreshToken);
router.get("/me", authenticate, getMe);

export default router;
