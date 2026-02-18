/**
 * Test QR Code Generation
 *
 * Run this file to test QR code generation:
 * node utils/testQRCode.js
 */

import QRCode from "qrcode";

const testQRCodeGeneration = async () => {
  console.log("🧪 Testing QR Code Generation...\n");

  try {
    // Test data
    const shopId = "test-shop-12345";
    const baseUrl = "http://localhost:3000";
    const trackingUrl = `${baseUrl}/queue/${shopId}`;

    console.log("📍 Tracking URL:", trackingUrl);
    console.log("⏳ Generating QR code...\n");

    // Generate QR code
    const startTime = Date.now();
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
    const endTime = Date.now();

    console.log("✅ QR Code generated successfully!\n");
    console.log("⏱️  Generation time:", endTime - startTime, "ms");
    console.log("📦 Base64 length:", qrCodeBase64.length, "characters");
    console.log(
      "📊 Estimated size:",
      Math.round(qrCodeBase64.length / 1024),
      "KB",
    );
    console.log("\n📝 QR Code Preview (first 100 chars):");
    console.log(qrCodeBase64.substring(0, 100) + "...\n");

    // Test multiple sizes
    console.log("🔍 Testing different sizes:\n");
    const sizes = [200, 300, 400, 500];

    for (const size of sizes) {
      const qr = await QRCode.toDataURL(trackingUrl, { width: size });
      const sizeKB = Math.round(qr.length / 1024);
      console.log(`  ${size}x${size}px: ${sizeKB} KB`);
    }

    console.log("\n✅ All tests passed!");
    console.log("\n💡 To use in HTML:");
    console.log('   <img src="data:image/png;base64,..." alt="QR Code" />');
  } catch (error) {
    console.error("\n❌ Test failed:", error.message);
    process.exit(1);
  }
};

// Run test
testQRCodeGeneration();
