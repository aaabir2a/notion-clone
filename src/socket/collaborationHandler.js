// src/socket/collaborationHandler.js
export const collaborationHandler = (io, socket) => {
  // Join page room
  socket.on("page:join", (pageId) => {
    socket.join(`page:${pageId}`);
    console.log(`User ${socket.user.id} joined page ${pageId}`);
  });

  // Leave page room
  socket.on("page:leave", (pageId) => {
    socket.leave(`page:${pageId}`);
  });

  // Block update
  socket.on("block:update", ({ pageId, blockId, content }) => {
    // Broadcast to all users in the page except sender
    socket.to(`page:${pageId}`).emit("block:updated", {
      blockId,
      content,
      userId: socket.user.id,
    });
  });

  // Cursor position
  socket.on("cursor:move", ({ pageId, position }) => {
    socket.to(`page:${pageId}`).emit("cursor:moved", {
      userId: socket.user.id,
      position,
    });
  });

  socket.on("comment:create", ({ pageId, comment }) => {
    socket.to(`page:${pageId}`).emit("comment:created", {
      comment,
      userId: socket.user.id,
    });
  });

  socket.on("comment:resolve", ({ pageId, commentId }) => {
    socket.to(`page:${pageId}`).emit("comment:resolved", {
      commentId,
      userId: socket.user.id,
    });
  });
};
