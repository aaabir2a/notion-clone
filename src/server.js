import http from "http";
import { Server } from "socket.io";
import app from "./app.js";
import { setupSocketHandlers } from "./socket/socketHandler.js";
import { config } from "./config/env.js";
import logger from "./utils/logger.js";
import prisma from "./config/database.js";

const PORT = config.port;

// Create HTTP server
const server = http.createServer(app);

// Setup Socket.IO
const io = new Server(server, {
  cors: {
    origin: config.frontend.url,
    credentials: true,
    methods: ["GET", "POST"],
  },
  transports: ["websocket", "polling"],
});

// Setup socket handlers
setupSocketHandlers(io);

// Make io accessible in routes if needed
app.set("io", io);

// Start server
server.listen(PORT, () => {
  logger.info(`
╔════════════════════════════════════════╗
║   🚀 Notion Clone Server Running      ║
╠════════════════════════════════════════╣
║   Port: ${PORT}                        
║   Environment: ${config.nodeEnv}       
║   URL: http://localhost:${PORT}        
║   Socket.IO: Active                    ║
╚════════════════════════════════════════╝
  `);
});

// Graceful shutdown
const gracefulShutdown = async (signal) => {
  logger.info(`\n${signal} received, starting graceful shutdown...`);

  // Close server
  server.close(async () => {
    logger.info("HTTP server closed");

    // Disconnect database
    await prisma.$disconnect();
    logger.info("Database disconnected");

    logger.info("Graceful shutdown completed");
    process.exit(0);
  });

  // Force shutdown after 10 seconds
  setTimeout(() => {
    logger.error("Forced shutdown due to timeout");
    process.exit(1);
  }, 10000);
};

// Handle shutdown signals
process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
process.on("SIGINT", () => gracefulShutdown("SIGINT"));

// Handle unhandled promise rejections
process.on("unhandledRejection", (err) => {
  logger.error("Unhandled Promise Rejection:", err);
  gracefulShutdown("UNHANDLED_REJECTION");
});

// Handle uncaught exceptions
process.on("uncaughtException", (err) => {
  logger.error("Uncaught Exception:", err);
  gracefulShutdown("UNCAUGHT_EXCEPTION");
});
