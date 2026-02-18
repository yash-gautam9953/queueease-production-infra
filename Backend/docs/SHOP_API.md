# Shop API Documentation

## Overview

This controller handles shop registration, login, and QR code generation using the `qrcode` npm package.

## Endpoints

### 1. Register Shop

**POST** `/api/shops/register`

Registers a new shop and generates a unique QR code.

**Request Body:**

```json
{
  "ownerName": "John Doe",
  "businessName": "John's Coffee Shop",
  "email": "john@coffeeshop.com",
  "password": "password123"
}
```

**Response (201 Created):**

```json
{
  "success": true,
  "message": "Shop registered successfully",
  "data": {
    "shop": {
      "_id": "65f1234567890abcdef12345",
      "ownerName": "John Doe",
      "businessName": "John's Coffee Shop",
      "email": "john@coffeeshop.com",
      "shopId": "l9x2k4m5p-a1b2c3",
      "qrCodeUrl": "http://localhost:3000/queue/l9x2k4m5p-a1b2c3",
      "qrCodeBase64": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA...",
      "createdAt": "2026-02-05T10:30:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Features:**

- ✅ Generates unique `shopId` (timestamp-based)
- ✅ Creates tracking URL: `https://yourapp.com/queue/{shopId}`
- ✅ Generates QR code as Base64 string (400x400px, high quality)
- ✅ Hashes password with bcrypt
- ✅ Creates initial queue entry
- ✅ Returns JWT token for authentication

---

### 2. Login Shop

**POST** `/api/shops/login`

Authenticates a shop owner.

**Request Body:**

```json
{
  "email": "john@coffeeshop.com",
  "password": "password123"
}
```

**Response (200 OK):**

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "shop": {
      "_id": "65f1234567890abcdef12345",
      "ownerName": "John Doe",
      "businessName": "John's Coffee Shop",
      "email": "john@coffeeshop.com",
      "shopId": "l9x2k4m5p-a1b2c3",
      "qrCodeUrl": "http://localhost:3000/queue/l9x2k4m5p-a1b2c3",
      "qrCodeBase64": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA..."
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

---

### 3. Get Shop by ShopId

**GET** `/api/shops/:shopId`

Retrieves shop information by shopId (public endpoint for customers).

**Example:** `GET /api/shops/l9x2k4m5p-a1b2c3`

**Response (200 OK):**

```json
{
  "success": true,
  "data": {
    "_id": "65f1234567890abcdef12345",
    "businessName": "John's Coffee Shop",
    "shopId": "l9x2k4m5p-a1b2c3",
    "qrCodeUrl": "http://localhost:3000/queue/l9x2k4m5p-a1b2c3",
    "qrCodeBase64": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA..."
  }
}
```

---

### 4. Regenerate QR Code

**POST** `/api/shops/:shopId/regenerate-qr`

Regenerates the QR code for a shop (useful if URL changes).

**Example:** `POST /api/shops/l9x2k4m5p-a1b2c3/regenerate-qr`

**Response (200 OK):**

```json
{
  "success": true,
  "message": "QR code regenerated successfully",
  "data": {
    "qrCodeUrl": "http://localhost:3000/queue/l9x2k4m5p-a1b2c3",
    "qrCodeBase64": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA..."
  }
}
```

---

## QR Code Specifications

**Package Used:** `qrcode` (v1.5.3)

**Generation Settings:**

- **Format:** Base64 Data URL (PNG)
- **Size:** 400x400 pixels
- **Error Correction:** High (H level)
- **Quality:** 0.92
- **Margin:** 1
- **Colors:** Black on White
- **Encoding:** UTF-8

**Base64 Format:**

```
data:image/png;base64,iVBORw0KGgoAAAANSUhEUg...
```

This can be directly used in HTML:

```html
<img src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUg..." alt="Shop QR Code" />
```

---

## Database Schema Updates

**Shop Model** now includes:

```javascript
{
  qrCodeUrl: String,      // The tracking URL
  qrCodeBase64: String,   // Base64 encoded QR code image
  shopId: String,         // Unique shop identifier
  // ... other fields
}
```

---

## Environment Variables Required

Add to `.env`:

```env
FRONTEND_URL=http://localhost:3000
JWT_SECRET=your-secret-key-here
```

---

## Installation

Run in the Backend folder:

```bash
npm install
```

This will install:

- `qrcode` - QR code generation
- `bcryptjs` - Password hashing
- `jsonwebtoken` - JWT authentication

---

## Usage Example

### Register a Shop

```bash
curl -X POST http://localhost:5000/api/shops/register \
  -H "Content-Type: application/json" \
  -d '{
    "ownerName": "Jane Smith",
    "businessName": "Jane'\''s Bakery",
    "email": "jane@bakery.com",
    "password": "secure123"
  }'
```

### Login

```bash
curl -X POST http://localhost:5000/api/shops/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "jane@bakery.com",
    "password": "secure123"
  }'
```

---

## Frontend Integration

### Display QR Code

```jsx
import { useState, useEffect } from "react";

function ShopQRCode({ shopId }) {
  const [qrCode, setQrCode] = useState("");

  useEffect(() => {
    fetch(`http://localhost:5000/api/shops/${shopId}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setQrCode(data.data.qrCodeBase64);
        }
      });
  }, [shopId]);

  return (
    <div>
      {qrCode && <img src={qrCode} alt="Shop QR Code" className="w-64 h-64" />}
    </div>
  );
}
```

### Download QR Code

```javascript
const downloadQRCode = (qrCodeBase64, businessName) => {
  const link = document.createElement("a");
  link.href = qrCodeBase64;
  link.download = `${businessName}-QR-Code.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
```

---

## Error Handling

All endpoints return consistent error responses:

**Error Response (400/401/404/500):**

```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error message (only in development)"
}
```

**Common Errors:**

- `400` - Missing required fields / Validation error
- `401` - Invalid credentials
- `404` - Shop not found
- `500` - Server error / QR generation failed

---

## Security Features

✅ Password hashing with bcrypt (10 salt rounds)  
✅ Password excluded from queries by default  
✅ JWT token authentication  
✅ Email validation with regex  
✅ Unique email and shopId constraints  
✅ Input sanitization (trim, lowercase)

---

## Next Steps

1. Add authentication middleware for protected routes
2. Implement token refresh mechanism
3. Add rate limiting for registration
4. Add email verification
5. Implement shop profile updates
6. Add analytics for QR code scans
