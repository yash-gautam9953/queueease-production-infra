import jwt from "jsonwebtoken";
import Shop from "../models/Shop.js";

const getAuthToken = (req) => {
  const header = req.headers.authorization;
  if (!header) return null;
  const [type, token] = header.split(" ");
  if (type !== "Bearer" || !token) return null;
  return token;
};

export const protectShop = async (req, res, next) => {
  try {
    const token = getAuthToken(req);
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Not authorized, missing token",
      });
    }

    const secret = process.env.JWT_SECRET || "your-secret-key";
    const decoded = jwt.verify(token, secret);

    const shop = await Shop.findById(decoded.id);
    if (!shop) {
      return res.status(401).json({
        success: false,
        message: "Not authorized, shop not found",
      });
    }

    // Ensure the token belongs to the shopId being accessed
    if (req.params.shopId && shop.shopId !== req.params.shopId) {
      return res.status(403).json({
        success: false,
        message: "Forbidden",
      });
    }

    req.shop = shop;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Not authorized, invalid token",
    });
  }
};

export default { protectShop };
