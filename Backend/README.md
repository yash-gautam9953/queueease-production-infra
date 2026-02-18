# Queue Ease Backend

A professional Node.js backend using Express.js and MongoDB.

## Project Structure

```
Backend/
├── config/           # Configuration files
│   ├── db.js        # MongoDB connection
│   └── socket.js    # Socket.IO configuration
├── models/          # Mongoose schemas
│   ├── Shop.js
│   ├── Queue.js
│   └── Customer.js
├── routes/          # API endpoints
│   ├── shopRoutes.js
│   └── exampleRoutes.js
├── controllers/     # Business logic
│   ├── shopController.js
│   └── exampleController.js
├── middleware/      # Custom middleware
│   └── errorMiddleware.js
├── utils/           # Utility functions
│   └── qrCodeGenerator.js
├── docs/            # API documentation
│   └── SHOP_API.md
├── .env            # Environment variables
├── .gitignore      # Git ignore file
├── package.json    # Dependencies
└── server.js       # Entry point
```

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Update the `.env` file with your MongoDB connection string:

```
PORT=5000
MONGO_URI=mongodb://localhost:27017/queue-ease
NODE_ENV=development
CLIENT_URL=http://localhost:3000
FRONTEND_URL=http://localhost:3000
JWT_SECRET=your-secret-key-here
```

### 3. Start the Server

**Development mode (with nodemon):**

```bash
npm run dev
```

**Production mode:**

```bash
npm start
```

The server will start on port 5000 and connect to MongoDB.

## Features

- ✅ ES6 Modules (`type: "module"`)
- ✅ MongoDB connection with Mongoose
- ✅ Express.js server setup
- ✅ CORS enabled
- ✅ Socket.IO for real-time updates
- ✅ QR Code generation (Base64 encoded)
- ✅ JWT authentication
- ✅ Password hashing with bcrypt
- ✅ Error handling middleware
- ✅ Environment variables with dotenv
- ✅ Professional folder structure

## API Endpoints

The base URL is `http://localhost:5000`

### Health Check

- `GET /` - Welcome message

### Shop Management

- `POST /api/shops/register` - Register new shop (generates QR code)
- `POST /api/shops/login` - Shop owner login
- `GET /api/shops/:shopId` - Get shop details by shopId
- `POST /api/shops/:shopId/regenerate-qr` - Regenerate QR code

**See [docs/SHOP_API.md](docs/SHOP_API.md) for detailed API documentation**

### Example Routes (Template)

- `GET /api/example` - Get all items
- `POST /api/example` - Create new item
- `GET /api/example/:id` - Get item by ID
- `PUT /api/example/:id` - Update item
- `DELETE /api/example/:id` - Delete item

## QR Code Generation

When a shop registers, the system automatically:

1. Generates a unique `shopId` (timestamp-based)
2. Creates a tracking URL: `https://yourapp.com/queue/{shopId}`
3. Converts the URL to a **Base64 QR code image** using the `qrcode` npm package
4. Saves the Base64 string in the `Shop` model's `qrCodeBase64` field

**QR Code Specifications:**

- Format: PNG (Base64 Data URL)
- Size: 400x400 pixels
- Error Correction: High (H level - 30%)
- Quality: 0.92
- Colors: Black on White

**Example Base64 Output:**

```
data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA...
```

This can be directly used in HTML or downloaded by shop owners.

## Socket.IO Events

### Client → Server

- `join-shop` - Join a shop's room
- `leave-shop` - Leave a shop's room

### Server → Client

- `token-updated` - Current token changed
- `customer-joined` - New customer joined queue
- `queue-reset` - Queue was reset

## Next Steps

1. Implement authentication middleware for protected routes
2. Add customer/queue management endpoints
3. Implement token refresh mechanism
4. Add rate limiting
5. Add email verification
6. Set up payment integration (if needed)

## Technologies Used

- Node.js
- Express.js
- MongoDB & Mongoose
- Socket.IO (real-time)
- **QRCode** (QR code generation)
- **bcryptjs** (password hashing)
- **jsonwebtoken** (JWT auth)
- dotenv
- CORS
