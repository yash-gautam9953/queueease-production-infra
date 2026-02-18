import QRCode from "qrcode";
import jwt from "jsonwebtoken";
import Shop from "../models/Shop.js";
import Queue from "../models/Queue.js";
import Customer from "../models/Customer.js";

// Generate unique shop ID
const generateShopId = () => {
  const timestamp = Date.now().toString(36);
  const randomStr = Math.random().toString(36).substring(2, 8);
  return `${timestamp}-${randomStr}`;
};

// Generate JWT token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || "your-secret-key", {
    expiresIn: "30d",
  });
};

/**
 * @desc    Register a new shop
 * @route   POST /api/shops/register
 * @access  Public
 */
export const registerShop = async (req, res) => {
  try {
    const { ownerName, businessName, email, password } = req.body;

    // Validate input
    if (!ownerName || !businessName || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields",
      });
    }

    // Check if shop already exists
    const existingShop = await Shop.findOne({ email });
    if (existingShop) {
      return res.status(400).json({
        success: false,
        message: "Shop with this email already exists",
      });
    }

    // Generate unique shop ID
    const shopId = generateShopId();

    // Generate QR code URL
    const baseUrl = process.env.FRONTEND_URL || "http://localhost:5173";
    const trackingUrl = `${baseUrl}/queue/${shopId}`;

    // Generate QR code as Base64 string
    let qrCodeBase64;
    try {
      qrCodeBase64 = await QRCode.toDataURL(trackingUrl, {
        errorCorrectionLevel: "H",
        type: "image/png",
        quality: 0.92,
        margin: 1,
        color: {
          dark: "#000000",
          light: "#FFFFFF",
        },
        width: 400,
      });
    } catch (qrError) {
      console.error("QR Code generation error:", qrError);
      return res.status(500).json({
        success: false,
        message: "Failed to generate QR code",
      });
    }

    // Create shop
    const shop = await Shop.create({
      ownerName,
      businessName,
      email,
      password,
      shopId,
      qrCodeUrl: trackingUrl,
      qrCodeBase64,
    });

    // Create initial queue for the shop
    await Queue.create({
      shopId: shop._id,
      currentToken: 0,
      totalTokens: 0,
      lastResetDate: new Date(),
    });

    // Generate authentication token
    const token = generateToken(shop._id);

    res.status(201).json({
      success: true,
      message: "Shop registered successfully",
      data: {
        shop: {
          _id: shop._id,
          ownerName: shop.ownerName,
          businessName: shop.businessName,
          email: shop.email,
          shopId: shop.shopId,
          qrCodeUrl: shop.qrCodeUrl,
          qrCodeBase64: shop.qrCodeBase64,
          createdAt: shop.createdAt,
        },
        token,
      },
    });
  } catch (error) {
    console.error("Register shop error:", error);
    res.status(500).json({
      success: false,
      message: "Server error during registration",
      error: error.message,
    });
  }
};

/**
 * @desc    Login shop owner
 * @route   POST /api/shops/login
 * @access  Public
 */
export const loginShop = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide email and password",
      });
    }

    // Find shop and include password for comparison
    const shop = await Shop.findOne({ email }).select("+password");
    if (!shop) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    // Compare passwords
    const isPasswordMatch = await shop.comparePassword(password);
    if (!isPasswordMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    // Generate token
    const token = generateToken(shop._id);

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        shop: {
          _id: shop._id,
          ownerName: shop.ownerName,
          businessName: shop.businessName,
          email: shop.email,
          shopId: shop.shopId,
          qrCodeUrl: shop.qrCodeUrl,
          qrCodeBase64: shop.qrCodeBase64,
        },
        token,
      },
    });
  } catch (error) {
    console.error("Login shop error:", error);
    res.status(500).json({
      success: false,
      message: "Server error during login",
      error: error.message,
    });
  }
};

/**
 * @desc    Get shop details by shopId
 * @route   GET /api/shops/:shopId
 * @access  Public
 */
export const getShopByShopId = async (req, res) => {
  try {
    const { shopId } = req.params;

    const shop = await Shop.findOne({ shopId });
    if (!shop) {
      return res.status(404).json({
        success: false,
        message: "Shop not found",
      });
    }

    res.status(200).json({
      success: true,
      data: {
        _id: shop._id,
        businessName: shop.businessName,
        shopId: shop.shopId,
        qrCodeUrl: shop.qrCodeUrl,
        qrCodeBase64: shop.qrCodeBase64,
      },
    });
  } catch (error) {
    console.error("Get shop error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

/**
 * @desc    Regenerate QR code for a shop
 * @route   POST /api/shops/:shopId/regenerate-qr
 * @access  Private (shop owner)
 */
export const regenerateQRCode = async (req, res) => {
  try {
    const { shopId } = req.params;

    const shop = await Shop.findOne({ shopId });
    if (!shop) {
      return res.status(404).json({
        success: false,
        message: "Shop not found",
      });
    }

    // Generate new QR code
    const baseUrl = process.env.FRONTEND_URL || "http://localhost:5173";
    const trackingUrl = `${baseUrl}/queue/${shopId}`;

    const qrCodeBase64 = await QRCode.toDataURL(trackingUrl, {
      errorCorrectionLevel: "H",
      type: "image/png",
      quality: 0.92,
      margin: 1,
      color: {
        dark: "#000000",
        light: "#FFFFFF",
      },
      width: 400,
    });

    shop.qrCodeBase64 = qrCodeBase64;
    shop.qrCodeUrl = trackingUrl;
    await shop.save();

    res.status(200).json({
      success: true,
      message: "QR code regenerated successfully",
      data: {
        qrCodeUrl: shop.qrCodeUrl,
        qrCodeBase64: shop.qrCodeBase64,
      },
    });
  } catch (error) {
    console.error("Regenerate QR code error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to regenerate QR code",
      error: error.message,
    });
  }
};

/**
 * @desc    Get current queue status for a shop
 * @route   GET /api/shops/:shopId/queue
 * @access  Public
 */
export const getQueueStatus = async (req, res) => {
  try {
    const { shopId } = req.params;

    // Find shop by shopId
    const shop = await Shop.findOne({ shopId });
    if (!shop) {
      return res.status(404).json({
        success: false,
        message: "Shop not found",
      });
    }

    // Find queue for this shop (and create it if missing for older records)
    const queue = await Queue.findOneAndUpdate(
      { shopId: shop._id },
      {
        $setOnInsert: {
          currentToken: 0,
          totalTokens: 0,
          lastResetDate: new Date(),
        },
      },
      { new: true, upsert: true },
    );

    const waitingCount = await Customer.countDocuments({
      shopId: shop._id,
      status: "waiting",
      tokenNumber: { $gt: queue.currentToken },
    });

    return res.status(200).json({
      success: true,
      data: {
        currentToken: queue.currentToken,
        totalTokens: queue.totalTokens,
        lastResetDate: queue.lastResetDate,
        waitingCount,
      },
    });
  } catch (error) {
    console.error("Get queue status error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

/**
 * @desc    Customer joins queue and gets token
 * @route   POST /api/shops/:shopId/join-queue
 * @access  Public
 */
export const joinQueue = async (req, res) => {
  try {
    const { shopId } = req.params;
    const { name = "Customer" } = req.body;

    // Find shop by shopId
    const shop = await Shop.findOne({ shopId });
    if (!shop) {
      return res.status(404).json({
        success: false,
        message: "Shop not found",
      });
    }

    // Atomically increment total tokens (prevents duplicate token numbers)
    const queue = await Queue.findOneAndUpdate(
      { shopId: shop._id },
      {
        $inc: { totalTokens: 1 },
        $setOnInsert: {
          currentToken: 0,
          lastResetDate: new Date(),
        },
      },
      { new: true, upsert: true },
    );

    // Create customer record
    const customer = await Customer.create({
      shopId: shop._id,
      tokenNumber: queue.totalTokens,
      name,
      status: "waiting",
    });

    const waitingCount = await Customer.countDocuments({
      shopId: shop._id,
      status: "waiting",
      tokenNumber: { $gt: queue.currentToken },
    });

    // Emit socket event to notify all clients
    const { emitCustomerJoined, emitTokenUpdate } =
      await import("../config/socket.js");
    emitCustomerJoined(shopId, {
      tokenNumber: customer.tokenNumber,
      name: customer.name,
    });
    emitTokenUpdate(shopId, {
      currentToken: queue.currentToken,
      totalTokens: queue.totalTokens,
      waitingCount,
    });

    res.status(201).json({
      success: true,
      message: "Successfully joined queue",
      data: {
        tokenNumber: customer.tokenNumber,
        currentToken: queue.currentToken,
        totalTokens: queue.totalTokens,
        lastResetDate: queue.lastResetDate,
        waitingCount,
        estimatedWait: (customer.tokenNumber - queue.currentToken) * 5,
      },
    });
  } catch (error) {
    console.error("Join queue error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to join queue",
      error: error.message,
    });
  }
};

/**
 * @desc    Move to next customer in queue
 * @route   POST /api/shops/:shopId/next-customer
 * @access  Private (shop owner)
 */
export const nextCustomer = async (req, res) => {
  try {
    const { shopId } = req.params;

    // Find shop by shopId
    const shop = await Shop.findOne({ shopId });
    if (!shop) {
      return res.status(404).json({
        success: false,
        message: "Shop not found",
      });
    }

    // Find queue for this shop
    const queue = await Queue.findOne({ shopId: shop._id });
    if (!queue) {
      return res.status(404).json({
        success: false,
        message: "Queue not found",
      });
    }

    const oldCurrentToken = queue.currentToken;

    // Find the next waiting customer after the current token.
    // This skips gaps created by cancellations so the queue doesn't get stuck.
    const nextWaiting = await Customer.findOne({
      shopId: shop._id,
      status: "waiting",
      tokenNumber: { $gt: oldCurrentToken },
    }).sort({ tokenNumber: 1 });

    if (!nextWaiting) {
      return res.status(400).json({
        success: false,
        message: "No more customers in queue",
      });
    }

    const newCurrentToken = nextWaiting.tokenNumber;

    // When moving to the next customer, the previously served token is done.
    // Delete it from DB so that the same device can generate a new token later.
    if (oldCurrentToken > 0) {
      await Customer.findOneAndDelete({
        shopId: shop._id,
        tokenNumber: oldCurrentToken,
      });
    }

    // Update current token (now serving)
    const updatedQueue = await queue.updateCurrentToken(newCurrentToken);

    const waitingCount = await Customer.countDocuments({
      shopId: shop._id,
      status: "waiting",
      tokenNumber: { $gt: updatedQueue.currentToken },
    });

    // Emit socket event
    const { emitTokenUpdate } = await import("../config/socket.js");
    emitTokenUpdate(shopId, {
      currentToken: updatedQueue.currentToken,
      totalTokens: updatedQueue.totalTokens,
      waitingCount,
    });

    res.status(200).json({
      success: true,
      message: "Moved to next customer",
      data: {
        currentToken: updatedQueue.currentToken,
        totalTokens: updatedQueue.totalTokens,
        waitingCount,
      },
    });
  } catch (error) {
    console.error("Next customer error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to move to next customer",
      error: error.message,
    });
  }
};

/**
 * @desc    Reset queue to zero
 * @route   POST /api/shops/:shopId/reset-queue
 * @access  Private (shop owner)
 */
export const resetQueue = async (req, res) => {
  try {
    const { shopId } = req.params;

    // Find shop by shopId
    const shop = await Shop.findOne({ shopId });
    if (!shop) {
      return res.status(404).json({
        success: false,
        message: "Shop not found",
      });
    }

    // Find queue for this shop
    const queue = await Queue.findOne({ shopId: shop._id });
    if (!queue) {
      return res.status(404).json({
        success: false,
        message: "Queue not found",
      });
    }

    // Reset queue
    const updatedQueue = await queue.resetQueue();

    // Clear all customers for this shop
    await Customer.deleteMany({ shopId: shop._id });

    // Emit socket event
    const { emitQueueReset } = await import("../config/socket.js");
    emitQueueReset(shopId);

    res.status(200).json({
      success: true,
      message: "Queue reset successfully",
      data: {
        currentToken: 0,
        totalTokens: 0,
        lastResetDate: updatedQueue.lastResetDate,
        waitingCount: 0,
      },
    });
  } catch (error) {
    console.error("Reset queue error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to reset queue",
      error: error.message,
    });
  }
};

/**
 * @desc    Cancel a customer's token (remove from waiting list)
 * @route   POST /api/shops/:shopId/cancel-token
 * @access  Public
 */
export const cancelToken = async (req, res) => {
  try {
    const { shopId } = req.params;
    const { tokenNumber } = req.body;

    const parsedToken = Number(tokenNumber);
    if (!Number.isInteger(parsedToken) || parsedToken < 1) {
      return res.status(400).json({
        success: false,
        message: "tokenNumber must be a positive integer",
      });
    }

    const shop = await Shop.findOne({ shopId });
    if (!shop) {
      return res.status(404).json({
        success: false,
        message: "Shop not found",
      });
    }

    const queue = await Queue.findOneAndUpdate(
      { shopId: shop._id },
      {
        $setOnInsert: {
          currentToken: 0,
          totalTokens: 0,
          lastResetDate: new Date(),
        },
      },
      { new: true, upsert: true },
    );

    if (parsedToken <= queue.currentToken) {
      const waitingCount = await Customer.countDocuments({
        shopId: shop._id,
        status: "waiting",
        tokenNumber: { $gt: queue.currentToken },
      });

      const { emitTokenUpdate } = await import("../config/socket.js");
      emitTokenUpdate(shopId, {
        currentToken: queue.currentToken,
        totalTokens: queue.totalTokens,
        waitingCount,
      });

      return res.status(200).json({
        success: true,
        message:
          parsedToken === queue.currentToken
            ? "This token is now serving; ask the admin to press Next"
            : "This token is already served",
        data: {
          currentToken: queue.currentToken,
          totalTokens: queue.totalTokens,
          waitingCount,
          cancelled: false,
        },
      });
    }

    const deleted = await Customer.findOneAndDelete({
      shopId: shop._id,
      tokenNumber: parsedToken,
      status: "waiting",
    });

    // If user cancelled the latest issued token, roll back the counter.
    const updatedQueue = deleted
      ? await Queue.findOneAndUpdate(
          { shopId: shop._id, totalTokens: parsedToken },
          { $inc: { totalTokens: -1 } },
          { new: true },
        )
      : null;

    const effectiveQueue = updatedQueue || queue;

    const waitingCount = await Customer.countDocuments({
      shopId: shop._id,
      status: "waiting",
      tokenNumber: { $gt: effectiveQueue.currentToken },
    });

    const { emitTokenUpdate } = await import("../config/socket.js");
    emitTokenUpdate(shopId, {
      currentToken: effectiveQueue.currentToken,
      totalTokens: effectiveQueue.totalTokens,
      waitingCount,
    });

    return res.status(200).json({
      success: true,
      message: deleted
        ? "Token cancelled"
        : "Token not found (already served/cancelled)",
      data: {
        currentToken: effectiveQueue.currentToken,
        totalTokens: effectiveQueue.totalTokens,
        waitingCount,
        cancelled: !!deleted,
      },
    });
  } catch (error) {
    console.error("Cancel token error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to cancel token",
      error: error.message,
    });
  }
};

/**
 * @desc    Get queue customers (now serving + waiting list)
 * @route   GET /api/shops/:shopId/customers
 * @access  Private (shop owner)
 */
export const getQueueCustomers = async (req, res) => {
  try {
    const { shopId } = req.params;

    const shop = await Shop.findOne({ shopId });
    if (!shop) {
      return res.status(404).json({
        success: false,
        message: "Shop not found",
      });
    }

    const queue = await Queue.findOne({ shopId: shop._id });
    if (!queue) {
      return res.status(200).json({
        success: true,
        data: {
          nowServing: null,
          waiting: [],
        },
      });
    }

    const nowServingToken = queue.currentToken;
    const [nowServing, waiting] = await Promise.all([
      nowServingToken > 0
        ? Customer.findOne({ shopId: shop._id, tokenNumber: nowServingToken })
        : Promise.resolve(null),
      Customer.find({ shopId: shop._id, tokenNumber: { $gt: nowServingToken } })
        .sort({ tokenNumber: 1 })
        .select("tokenNumber name createdAt"),
    ]);

    res.status(200).json({
      success: true,
      data: {
        nowServing: nowServing
          ? {
              tokenNumber: nowServing.tokenNumber,
              name: nowServing.name,
              createdAt: nowServing.createdAt,
            }
          : null,
        waiting,
      },
    });
  } catch (error) {
    console.error("Get queue customers error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

export default {
  registerShop,
  loginShop,
  getShopByShopId,
  regenerateQRCode,
  getQueueStatus,
  joinQueue,
  nextCustomer,
  resetQueue,
};
