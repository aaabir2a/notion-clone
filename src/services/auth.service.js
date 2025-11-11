import prisma from '../config/database.js';
import { hashPassword, comparePassword } from '../utils/bcrypt.js';
import { generateAccessToken, generateRefreshToken } from '../utils/jwt.js';
import { ApiError } from '../utils/apiError.js';

export const authService = {
  async register({ email, password, name }) {
    // Check if user exists
    const existingUser = await prisma.user.findUnique({ 
      where: { email } 
    });
    
    if (existingUser) {
      throw new ApiError(409, 'User with this email already exists');
    }
    
    // Hash password
    const hashedPassword = await hashPassword(password);
    
    // Create user
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name
      },
      select: {
        id: true,
        email: true,
        name: true,
        avatar: true,
        createdAt: true
      }
    });
    
    // Generate tokens
    const accessToken = generateAccessToken({ 
      id: user.id, 
      email: user.email 
    });
    const refreshToken = generateRefreshToken({ 
      id: user.id 
    });
    
    return { user, accessToken, refreshToken };
  },
  
  async login({ email, password }) {
    // Find user
    const user = await prisma.user.findUnique({ 
      where: { email } 
    });
    
    if (!user) {
      throw new ApiError(401, 'Invalid email or password');
    }
    
    // Verify password
    const isPasswordValid = await comparePassword(password, user.password);
    
    if (!isPasswordValid) {
      throw new ApiError(401, 'Invalid email or password');
    }
    
    // Generate tokens
    const accessToken = generateAccessToken({ 
      id: user.id, 
      email: user.email 
    });
    const refreshToken = generateRefreshToken({ 
      id: user.id 
    });
    
    const { password: _, ...userWithoutPassword } = user;
    
    return { user: userWithoutPassword, accessToken, refreshToken };
  },
  
  async getUserById(userId) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        avatar: true,
        createdAt: true,
        emailVerified: true
      }
    });
    
    if (!user) {
      throw new ApiError(404, 'User not found');
    }
    
    return user;
  },
  
  async updateProfile(userId, data) {
    const { name, avatar } = data;
    
    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        ...(name && { name }),
        ...(avatar && { avatar })
      },
      select: {
        id: true,
        email: true,
        name: true,
        avatar: true
      }
    });
    
    return user;
  }
};
