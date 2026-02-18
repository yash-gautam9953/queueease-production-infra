# QR Code Implementation Quick Start

## Overview

This implementation adds QR code generation to shop registration using the `qrcode` npm package. When a shop registers, a unique Base64 QR code is automatically generated and stored in the database.

## What Was Added

### 1. Dependencies (package.json)

```json
{
  "qrcode": "^1.5.3", // QR code generation
  "bcryptjs": "^2.4.3", // Password hashing
  "jsonwebtoken": "^9.0.2" // JWT authentication
}
```

### 2. Shop Model Updates (models/Shop.js)

```javascript
qrCodeBase64: String,  // NEW: Stores Base64 QR code image
password: {            // UPDATED: Added bcrypt hashing
  // Auto-hashed before saving
}
```

### 3. Shop Controller (controllers/shopController.js)

**Key Functions:**

- `registerShop()` - Registers shop + generates QR code
- `loginShop()` - Authenticates shop owner
- `getShopByShopId()` - Gets shop info (for customers)
- `regenerateQRCode()` - Regenerates QR code if needed

### 4. Shop Routes (routes/shopRoutes.js)

```
POST   /api/shops/register
POST   /api/shops/login
GET    /api/shops/:shopId
POST   /api/shops/:shopId/regenerate-qr
```

### 5. Environment Variables (.env)

```env
FRONTEND_URL=http://localhost:3000
JWT_SECRET=your-secret-key-here
```

### 6. Utilities (utils/)

- `qrCodeGenerator.js` - Reusable QR generation functions
- `testQRCode.js` - Test script

### 7. Documentation (docs/)

- `SHOP_API.md` - Complete API documentation

## Installation

```bash
cd Backend
npm install
```

This installs all new dependencies including `qrcode`.

## Testing

### Test QR Generation (Optional)

```bash
node utils/testQRCode.js
```

### Start the Server

```bash
npm run dev
```

## Usage Example

### 1. Register a Shop

```bash
curl -X POST http://localhost:5000/api/shops/register \
  -H "Content-Type: application/json" \
  -d '{
    "ownerName": "John Doe",
    "businessName": "John'\''s Shop",
    "email": "john@shop.com",
    "password": "secure123"
  }'
```

**Response:**

```json
{
  "success": true,
  "data": {
    "shop": {
      "shopId": "l9x2k4m5p-a1b2c3",
      "qrCodeUrl": "http://localhost:3000/queue/l9x2k4m5p-a1b2c3",
      "qrCodeBase64": "data:image/png;base64,iVBORw0KGgoAAAA..."
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### 2. Display QR Code in Frontend

**React Component:**

```jsx
function ShopQRCode({ qrCodeBase64 }) {
  return <img src={qrCodeBase64} alt="Shop QR Code" className="w-64 h-64" />;
}
```

**Download QR Code:**

```javascript
const downloadQR = (qrCodeBase64) => {
  const link = document.createElement("a");
  link.href = qrCodeBase64;
  link.download = "shop-qr-code.png";
  link.click();
};
```

## How It Works

### Registration Flow:

```
1. Shop owner submits registration form
   ↓
2. Backend generates unique shopId (timestamp-based)
   ↓
3. Create tracking URL: http://localhost:3000/queue/{shopId}
   ↓
4. Generate QR code from URL using qrcode package
   ↓
5. Convert QR code to Base64 string (data:image/png;base64,...)
   ↓
6. Hash password with bcrypt
   ↓
7. Save shop with QR code to MongoDB
   ↓
8. Create initial queue entry
   ↓
9. Return shop data + JWT token
```

### QR Code Scanning Flow:

```
1. Customer scans QR code
   ↓
2. Opens: http://localhost:3000/queue/{shopId}
   ↓
3. Frontend fetches shop details
   ↓
4. Customer joins queue
   ↓
5. Real-time updates via Socket.IO
```

## QR Code Specifications

- **Format:** PNG (Base64 Data URL)
- **Size:** 400x400 pixels
- **Error Correction:** High (30% recoverable)
- **Quality:** 0.92
- **Colors:** Black on White (#000000 / #FFFFFF)
- **Output Size:** ~5-10 KB

## Integration with Frontend

### Update ShopAdmin Component

Replace the QR code generation with API call:

```jsx
const [shopData, setShopData] = useState(null);

useEffect(() => {
  // Get shop data from login/register response
  const shop = localStorage.getItem("shop");
  if (shop) {
    setShopData(JSON.parse(shop));
  }
}, []);

// Display QR Code
{
  shopData?.qrCodeBase64 && (
    <img
      src={shopData.qrCodeBase64}
      alt="Shop QR Code"
      className="w-full h-auto rounded-lg"
    />
  );
}
```

### Update Register Page

Save the response data:

```jsx
const handleRegister = async (formData) => {
  const response = await fetch("http://localhost:5000/api/shops/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(formData),
  });

  const data = await response.json();

  if (data.success) {
    // Save shop data and token
    localStorage.setItem("shop", JSON.stringify(data.data.shop));
    localStorage.setItem("token", data.data.token);

    // Redirect to dashboard
    navigate("/dashboard");
  }
};
```

## Troubleshooting

### QR Code Not Generating

- Check `FRONTEND_URL` in `.env`
- Verify `qrcode` package is installed
- Check console for errors

### QR Code Not Displaying

- Verify Base64 string starts with `data:image/png;base64,`
- Check image src attribute
- Verify no CORS issues

### QR Code Scan Not Working

- Ensure URL is correct format
- Test with multiple QR scanner apps
- Verify frontend route exists

## Security Notes

✅ Passwords hashed with bcrypt (10 salt rounds)  
✅ JWT tokens expire in 30 days  
✅ Email validation with regex  
✅ Unique constraints on email and shopId  
✅ Passwords excluded from queries by default

## Next Steps

1. ✅ QR code generation implemented
2. ⏳ Add authentication middleware
3. ⏳ Integrate with frontend register/login pages
4. ⏳ Add customer queue management
5. ⏳ Implement real-time queue updates
6. ⏳ Add analytics for QR scans

## Resources

- [QRCode Package Docs](https://www.npmjs.com/package/qrcode)
- [Shop API Documentation](./docs/SHOP_API.md)
- [Mongoose Schema Guide](https://mongoosejs.com/docs/guide.html)
- [JWT Authentication](https://jwt.io/)

---

**Ready to use!** The QR code system is fully functional and integrated with your shop registration flow.
