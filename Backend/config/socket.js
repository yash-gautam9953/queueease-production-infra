import { Server } from "socket.io";

let io;

const shouldLogSocket = () => {
  if (process.env.SOCKET_LOGS === "true") return true;
  return false;
};

/**
 * Initialize Socket.IO server
 * @param {Object} server - HTTP server instance
 */
export const initializeSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_URL || "http://localhost:5173",
      methods: ["GET", "POST"],
      credentials: true,
    },
  });

  io.on("connection", (socket) => {
    if (shouldLogSocket()) {
      console.log(`✅ New client connected: ${socket.id}`);
    }

    // Handle joining a shop room
    socket.on("join-shop", (shopId) => {
      if (!shopId) {
        socket.emit("error", { message: "Shop ID is required" });
        return;
      }

      socket.join(shopId);
      if (shouldLogSocket()) {
        console.log(`🏪 Client ${socket.id} joined shop room: ${shopId}`);
      }

      // Notify the client that they successfully joined
      socket.emit("joined-shop", {
        shopId,
        message: `Successfully joined shop ${shopId}`,
      });
    });

    // Handle leaving a shop room
    socket.on("leave-shop", (shopId) => {
      if (!shopId) {
        socket.emit("error", { message: "Shop ID is required" });
        return;
      }

      socket.leave(shopId);
      if (shouldLogSocket()) {
        console.log(`🚪 Client ${socket.id} left shop room: ${shopId}`);
      }

      socket.emit("left-shop", {
        shopId,
        message: `Left shop ${shopId}`,
      });
    });

    // Handle disconnection
    socket.on("disconnect", () => {
      if (shouldLogSocket()) {
        console.log(`❌ Client disconnected: ${socket.id}`);
      }
    });

    // Handle errors
    socket.on("error", (error) => {
      console.error(`⚠️ Socket error for ${socket.id}:`, error);
    });
  });

  if (shouldLogSocket()) {
    console.log("🔌 Socket.IO initialized");
  }
  return io;
};

/**
 * Get the Socket.IO instance
 * @returns {Object} Socket.IO instance
 */
export const getIO = () => {
  if (!io) {
    throw new Error("Socket.IO not initialized. Call initializeSocket first.");
  }
  return io;
};

/**
 * Emit token update to all clients in a shop room
 * @param {String} shopId - The shop ID
 * @param {Object} data - Token data to emit
 */
export const emitTokenUpdate = (shopId, data) => {
  if (!io) {
    console.error("Socket.IO not initialized");
    return;
  }

  io.to(shopId).emit("token-updated", {
    shopId,
    currentToken: data.currentToken,
    totalTokens: data.totalTokens,
    ...(typeof data.waitingCount === "number"
      ? { waitingCount: data.waitingCount }
      : {}),
    timestamp: new Date().toISOString(),
  });

  if (shouldLogSocket()) {
    console.log(`📢 Emitted token-updated to shop ${shopId}:`, data);
  }
};

/**
 * Emit new customer joined to all clients in a shop room
 * @param {String} shopId - The shop ID
 * @param {Object} customerData - Customer data
 */
export const emitCustomerJoined = (shopId, customerData) => {
  if (!io) {
    console.error("Socket.IO not initialized");
    return;
  }

  io.to(shopId).emit("customer-joined", {
    shopId,
    customer: customerData,
    timestamp: new Date().toISOString(),
  });

  if (shouldLogSocket()) {
    console.log(`📢 Emitted customer-joined to shop ${shopId}`);
  }
};

/**
 * Emit queue reset to all clients in a shop room
 * @param {String} shopId - The shop ID
 */
export const emitQueueReset = (shopId) => {
  if (!io) {
    console.error("Socket.IO not initialized");
    return;
  }

  io.to(shopId).emit("queue-reset", {
    shopId,
    message: "Queue has been reset",
    timestamp: new Date().toISOString(),
  });

  if (shouldLogSocket()) {
    console.log(`📢 Emitted queue-reset to shop ${shopId}`);
  }
};

export default {
  initializeSocket,
  getIO,
  emitTokenUpdate,
  emitCustomerJoined,
  emitQueueReset,
};
