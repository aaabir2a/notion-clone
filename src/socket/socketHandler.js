import { verifyAccessToken } from "../utils/jwt.js";
import { collaborationHandler } from "./collaborationHandler.js";
import { presenceHandler } from "./presenceHandler.js";
import logger from "../utils/logger.js";

export const setupSocketHandlers = (io) => {
  // Authentication middleware
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;

    if (!token) {
      return next(new Error("Authentication error: No token provided"));
    }

    try {
      const decoded = verifyAccessToken(token);
      socket.user = decoded;
      next();
    } catch (err) {
      next(new Error("Authentication error: Invalid token"));
    }
  });

  io.on("connection", (socket) => {
    logger.info(`User connected: ${socket.user.id} (${socket.id})`);

    // Setup handlers
    collaborationHandler(io, socket);
    presenceHandler(io, socket);

    socket.on("disconnect", (reason) => {
      logger.info(
        `User disconnected: ${socket.user.id} (${socket.id}) - Reason: ${reason}`
      );
    });

    socket.on("error", (error) => {
      logger.error(`Socket error for user ${socket.user.id}:`, error);
    });
  });
};
