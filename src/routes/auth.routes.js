import express from "express";
import {
  register,
  login,
  logout,
  refreshToken,
  getMe,
  updateProfile,
} from "../controllers/auth.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validation.middleware.js";
import { registerSchema, loginSchema } from "../utils/validators.js";
import { rateLimiter } from "../middlewares/rateLimit.middleware.js";

const router = express.Router();

// Public routes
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

router.post("/refresh", refreshToken);

// Protected routes
router.use(authenticate);

router.post("/logout", logout);
router.get("/me", getMe);
router.patch("/profile", updateProfile);

export default router;
