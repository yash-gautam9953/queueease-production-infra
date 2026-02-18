/**
 * QR Code Generation Example
 *
 * This file demonstrates how the QR code is generated
 * during shop registration using the 'qrcode' npm package.
 */

import QRCode from "qrcode";

/**
 * Generate QR Code as Base64 string
 *
 * @param {string} shopId - Unique shop identifier
 * @param {string} baseUrl - Frontend base URL (default: http://localhost:5173)
 * @returns {Promise<string>} Base64 encoded QR code image
 */
export const generateShopQRCode = async (
  shopId,
  baseUrl = "http://localhost:5173",
) => {
  try {
    // Step 1: Create the tracking URL
    const trackingUrl = `${baseUrl}/queue/${shopId}`;
    console.log("📍 Tracking URL:", trackingUrl);

    // Step 2: Generate QR code with custom options
    const qrCodeBase64 = await QRCode.toDataURL(trackingUrl, {
      // High error correction level (L, M, Q, H)
      // H = 30% of data can be restored if damaged
      errorCorrectionLevel: "H",

      // Output type
      type: "image/png",

      // Quality of the image (0.0 - 1.0)
      quality: 0.92,

      // Margin around the QR code (in modules)
      margin: 1,

      // Color settings
      color: {
        dark: "#000000", // Dark modules (typically black)
        light: "#FFFFFF", // Light modules (typically white)
      },

      // Size of the QR code (in pixels)
      width: 400,
    });

    console.log("✅ QR Code generated successfully");
    console.log("📦 Base64 length:", qrCodeBase64.length, "characters");

    return qrCodeBase64;
  } catch (error) {
    console.error("❌ QR Code generation failed:", error);
    throw new Error("Failed to generate QR code");
  }
};

/**
 * Alternative: Generate QR Code as Buffer (for file storage)
 *
 * @param {string} shopId - Unique shop identifier
 * @param {string} baseUrl - Frontend base URL
 * @returns {Promise<Buffer>} QR code image buffer
 */
export const generateShopQRCodeBuffer = async (
  shopId,
  baseUrl = "http://localhost:5173",
) => {
  const trackingUrl = `${baseUrl}/queue/${shopId}`;

  return await QRCode.toBuffer(trackingUrl, {
    errorCorrectionLevel: "H",
    type: "png",
    margin: 1,
    width: 400,
  });
};

/**
 * Alternative: Save QR Code as File
 *
 * @param {string} shopId - Unique shop identifier
 * @param {string} filePath - Path to save the QR code
 * @param {string} baseUrl - Frontend base URL
 */
export const saveShopQRCodeToFile = async (
  shopId,
  filePath,
  baseUrl = "http://localhost:5173",
) => {
  const trackingUrl = `${baseUrl}/queue/${shopId}`;

  await QRCode.toFile(filePath, trackingUrl, {
    errorCorrectionLevel: "H",
    type: "png",
    margin: 1,
    width: 400,
    color: {
      dark: "#000000",
      light: "#FFFFFF",
    },
  });

  console.log(`✅ QR Code saved to: ${filePath}`);
};

// Example Usage
const exampleUsage = async () => {
  const shopId = "l9x2k4m5p-a1b2c3";

  // Generate Base64 QR code
  const qrCodeBase64 = await generateShopQRCode(shopId);
  console.log("QR Code (Base64):", qrCodeBase64.substring(0, 50) + "...");

  // The Base64 string can be:
  // 1. Saved directly to MongoDB
  // 2. Sent in API response
  // 3. Used in HTML: <img src="{qrCodeBase64}" />
};

// Uncomment to test:
// exampleUsage();

export default {
  generateShopQRCode,
  generateShopQRCodeBuffer,
  saveShopQRCodeToFile,
};
