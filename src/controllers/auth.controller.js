import { authService } from "../services/auth.service.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { verifyRefreshToken, generateAccessToken } from "../utils/jwt.js";

export const register = asyncHandler(async (req, res) => {
  const { email, password, name } = req.body;

  const result = await authService.register({ email, password, name });

  // Set HTTP-only cookie for refresh token
  res.cookie("refreshToken", result.refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });

  return ApiResponse.created(
    res,
    {
      user: result.user,
      accessToken: result.accessToken,
    },
    "User registered successfully"
  );
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const result = await authService.login({ email, password });

  res.cookie("refreshToken", result.refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  return ApiResponse.success(
    res,
    {
      user: result.user,
      accessToken: result.accessToken,
    },
    "Login successful"
  );
});

export const logout = asyncHandler(async (req, res) => {
  res.clearCookie("refreshToken");
  return ApiResponse.success(res, null, "Logout successful");
});

export const refreshToken = asyncHandler(async (req, res) => {
  const { refreshToken } = req.cookies;

  if (!refreshToken) {
    return ApiResponse.error(res, "Refresh token not found", 401);
  }

  const decoded = verifyRefreshToken(refreshToken);
  const accessToken = generateAccessToken({
    id: decoded.id,
    email: decoded.email,
  });

  return ApiResponse.success(res, { accessToken }, "Token refreshed");
});

export const getMe = asyncHandler(async (req, res) => {
  const user = await authService.getUserById(req.user.id);
  return ApiResponse.success(res, { user });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, avatar } = req.body;
  const user = await authService.updateProfile(req.user.id, { name, avatar });
  return ApiResponse.success(res, { user }, "Profile updated successfully");
});
