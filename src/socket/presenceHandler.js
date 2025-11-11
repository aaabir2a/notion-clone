// Track active users in each page
const pagePresence = new Map();

export const presenceHandler = (io, socket) => {
  // Update presence when joining a page
  socket.on("presence:join", ({ pageId, user }) => {
    if (!pagePresence.has(pageId)) {
      pagePresence.set(pageId, new Map());
    }

    const usersInPage = pagePresence.get(pageId);
    usersInPage.set(socket.user.id, {
      ...user,
      socketId: socket.id,
      lastSeen: Date.now(),
    });

    // Broadcast updated presence list
    io.to(`page:${pageId}`).emit("presence:updated", {
      users: Array.from(usersInPage.values()),
    });
  });

  // Update presence when leaving
  socket.on("presence:leave", ({ pageId }) => {
    if (pagePresence.has(pageId)) {
      const usersInPage = pagePresence.get(pageId);
      usersInPage.delete(socket.user.id);

      if (usersInPage.size === 0) {
        pagePresence.delete(pageId);
      } else {
        io.to(`page:${pageId}`).emit("presence:updated", {
          users: Array.from(usersInPage.values()),
        });
      }
    }
  });

  // Update user activity
  socket.on("presence:heartbeat", ({ pageId }) => {
    if (pagePresence.has(pageId)) {
      const usersInPage = pagePresence.get(pageId);
      const user = usersInPage.get(socket.user.id);

      if (user) {
        user.lastSeen = Date.now();
        usersInPage.set(socket.user.id, user);
      }
    }
  });

  // Handle disconnect
  socket.on("disconnect", () => {
    // Remove user from all pages
    for (const [pageId, usersInPage] of pagePresence.entries()) {
      if (usersInPage.has(socket.user.id)) {
        usersInPage.delete(socket.user.id);

        if (usersInPage.size === 0) {
          pagePresence.delete(pageId);
        } else {
          io.to(`page:${pageId}`).emit("presence:updated", {
            users: Array.from(usersInPage.values()),
          });
        }
      }
    }
  });
};

// Cleanup stale presence (run periodically)
setInterval(() => {
  const now = Date.now();
  const timeout = 30000; // 30 seconds

  for (const [pageId, usersInPage] of pagePresence.entries()) {
    for (const [userId, user] of usersInPage.entries()) {
      if (now - user.lastSeen > timeout) {
        usersInPage.delete(userId);
      }
    }
    if (usersInPage.size === 0) {
      pagePresence.delete(pageId);
    }
  }
}, 60000); // Run every minute
