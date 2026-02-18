# 🧪 Queue Ease Testing Guide

## ✅ Backend is Running Successfully!

You should see:

```
✅ MongoDB Connected: url-shortner-db.mvd80ji.mongodb.net
🔌 Socket.IO initialized
Server running in development mode on port 5000
Socket.IO ready for connections
```

---

## 🚀 Quick Test Menu

### Test 1: Register a Shop (Creates QR Code)

### Test 2: Login to Shop

### Test 3: View QR Code in Browser

### Test 4: Test Frontend Pages

### Test 5: Test Socket.IO Real-Time Updates

---

## 📝 Test 1: Register a Shop

### Using PowerShell (Copy & Paste):

```powershell
$body = @{
    ownerName = "John Doe"
    businessName = "John's Coffee Shop"
    email = "john@coffee.com"
    password = "password123"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:5000/api/shops/register" -Method POST -ContentType "application/json" -Body $body | ConvertTo-Json -Depth 10
```

### Using curl (Git Bash or WSL):

```bash
curl -X POST http://localhost:5000/api/shops/register \
  -H "Content-Type: application/json" \
  -d '{
    "ownerName": "John Doe",
    "businessName": "Johns Coffee Shop",
    "email": "john@coffee.com",
    "password": "password123"
  }'
```

### Expected Response:

```json
{
  "success": true,
  "message": "Shop registered successfully",
  "data": {
    "shop": {
      "_id": "65f1234567890abcdef12345",
      "ownerName": "John Doe",
      "businessName": "John's Coffee Shop",
      "email": "john@coffee.com",
      "shopId": "l9x2k4m5p-a1b2c3",
      "qrCodeUrl": "http://localhost:3000/queue/l9x2k4m5p-a1b2c3",
      "qrCodeBase64": "data:image/png;base64,iVBORw0KGgo...",
      "createdAt": "2026-02-05T..."
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**✅ Success if:** You get `"success": true` and a QR code Base64 string

**📝 Save the `shopId`** from the response - you'll need it for testing!

---

## 📝 Test 2: Login to Shop

### PowerShell:

```powershell
$body = @{
    email = "john@coffee.com"
    password = "password123"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:5000/api/shops/login" -Method POST -ContentType "application/json" -Body $body | ConvertTo-Json -Depth 10
```

### curl:

```bash
curl -X POST http://localhost:5000/api/shops/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@coffee.com",
    "password": "password123"
  }'
```

**✅ Success if:** You get the shop data and JWT token

---

## 📝 Test 3: Get Shop by ShopId

### PowerShell (replace YOUR_SHOP_ID):

```powershell
Invoke-RestMethod -Uri "http://localhost:5000/api/shops/YOUR_SHOP_ID" -Method GET | ConvertTo-Json -Depth 10
```

### Browser:

Just open: `http://localhost:5000/api/shops/YOUR_SHOP_ID`

### curl:

```bash
curl http://localhost:5000/api/shops/YOUR_SHOP_ID
```

**✅ Success if:** You see shop details with QR code

---

## 🖼️ Test 4: View QR Code in Browser

### Create HTML Test File:

Save this as `test-qr.html` in Backend folder:

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>QR Code Test</title>
    <style>
      body {
        font-family: Arial, sans-serif;
        padding: 40px;
        background: #f5f5f5;
      }
      .container {
        max-width: 600px;
        margin: 0 auto;
        background: white;
        padding: 30px;
        border-radius: 10px;
        box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
      }
      input {
        width: 100%;
        padding: 12px;
        margin: 10px 0;
        border: 2px solid #ddd;
        border-radius: 5px;
        font-size: 14px;
      }
      button {
        background: #0ea5e9;
        color: white;
        padding: 12px 24px;
        border: none;
        border-radius: 5px;
        cursor: pointer;
        font-size: 16px;
        width: 100%;
        margin-top: 10px;
      }
      button:hover {
        background: #0284c7;
      }
      #result {
        margin-top: 30px;
      }
      img {
        max-width: 100%;
        border: 2px solid #ddd;
        border-radius: 10px;
        padding: 10px;
        background: white;
      }
      .info {
        background: #e0f2fe;
        padding: 15px;
        border-radius: 5px;
        margin: 20px 0;
      }
      .success {
        background: #dcfce7;
        color: #166534;
        padding: 15px;
        border-radius: 5px;
        margin: 15px 0;
      }
      .error {
        background: #fee2e2;
        color: #991b1b;
        padding: 15px;
        border-radius: 5px;
        margin: 15px 0;
      }
    </style>
  </head>
  <body>
    <div class="container">
      <h1>🧪 Test Shop Registration & QR Code</h1>

      <div class="info">
        <strong>Step 1:</strong> Register a new shop<br />
        <strong>Step 2:</strong> View the generated QR code<br />
        <strong>Step 3:</strong> Scan it with your phone!
      </div>

      <h2>Register New Shop</h2>
      <input
        type="text"
        id="ownerName"
        placeholder="Owner Name"
        value="Test Owner"
      />
      <input
        type="text"
        id="businessName"
        placeholder="Business Name"
        value="Test Business"
      />
      <input
        type="email"
        id="email"
        placeholder="Email"
        value="test@example.com"
      />
      <input
        type="password"
        id="password"
        placeholder="Password"
        value="password123"
      />
      <button onclick="registerShop()">Register Shop & Generate QR</button>

      <div id="result"></div>
    </div>

    <script>
      async function registerShop() {
        const resultDiv = document.getElementById("result");
        resultDiv.innerHTML =
          "<p>⏳ Registering shop and generating QR code...</p>";

        try {
          const response = await fetch(
            "http://localhost:5000/api/shops/register",
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                ownerName: document.getElementById("ownerName").value,
                businessName: document.getElementById("businessName").value,
                email: document.getElementById("email").value,
                password: document.getElementById("password").value,
              }),
            },
          );

          const data = await response.json();

          if (data.success) {
            resultDiv.innerHTML = `
                        <div class="success">
                            <h3>✅ Registration Successful!</h3>
                            <p><strong>Business:</strong> ${data.data.shop.businessName}</p>
                            <p><strong>Shop ID:</strong> ${data.data.shop.shopId}</p>
                            <p><strong>QR URL:</strong> <a href="${data.data.shop.qrCodeUrl}" target="_blank">${data.data.shop.qrCodeUrl}</a></p>
                        </div>
                        
                        <h3>📱 Your QR Code:</h3>
                        <img src="${data.data.shop.qrCodeBase64}" alt="Shop QR Code">
                        
                        <div class="info" style="margin-top: 20px;">
                            <strong>💡 Test It:</strong><br>
                            1. Scan this QR code with your phone<br>
                            2. It should open: ${data.data.shop.qrCodeUrl}<br>
                            3. Right-click image to download
                        </div>
                    `;
          } else {
            resultDiv.innerHTML = `<div class="error">❌ Error: ${data.message}</div>`;
          }
        } catch (error) {
          resultDiv.innerHTML = `<div class="error">❌ Error: ${error.message}</div>`;
        }
      }
    </script>
  </body>
</html>
```

**Then open it:**

```powershell
start test-qr.html
```

**✅ Success if:** You see a QR code image that you can scan with your phone!

---

## 🌐 Test 5: Test Frontend

### Start Frontend Server:

```powershell
# Open new PowerShell terminal
cd ..\Frontend
npm install   # if not done yet
npm run dev
```

**Frontend will open at: http://localhost:3000**

### Test These Pages:

1. ✅ **Home** - http://localhost:3000/
2. ✅ **Register** - http://localhost:3000/register
3. ✅ **Login** - http://localhost:3000/login
4. ✅ **Dashboard** - http://localhost:3000/dashboard
5. ✅ **Customer View** - http://localhost:3000/queue/YOUR_SHOP_ID

---

## 🔌 Test 6: Socket.IO Real-Time Updates

### Create Socket Test File:

Save as `test-socket.html` in Backend folder:

```html
<!DOCTYPE html>
<html>
  <head>
    <title>Socket.IO Test</title>
    <script src="https://cdn.socket.io/4.6.1/socket.io.min.js"></script>
    <style>
      body {
        font-family: Arial;
        padding: 20px;
        background: #f5f5f5;
      }
      .container {
        max-width: 800px;
        margin: 0 auto;
        background: white;
        padding: 30px;
        border-radius: 10px;
      }
      input {
        padding: 10px;
        width: 300px;
        margin: 10px;
        border: 2px solid #ddd;
        border-radius: 5px;
      }
      button {
        padding: 10px 20px;
        background: #0ea5e9;
        color: white;
        border: none;
        border-radius: 5px;
        cursor: pointer;
        margin: 5px;
      }
      button:hover {
        background: #0284c7;
      }
      .log {
        background: #1f2937;
        color: #10b981;
        padding: 15px;
        border-radius: 5px;
        margin: 20px 0;
        height: 300px;
        overflow-y: auto;
        font-family: monospace;
      }
      .status {
        padding: 10px;
        margin: 10px 0;
        border-radius: 5px;
      }
      .connected {
        background: #dcfce7;
        color: #166534;
      }
      .disconnected {
        background: #fee2e2;
        color: #991b1b;
      }
    </style>
  </head>
  <body>
    <div class="container">
      <h1>🔌 Socket.IO Connection Test</h1>

      <div id="status" class="status disconnected">❌ Disconnected</div>

      <h3>Join Shop Room:</h3>
      <input
        type="text"
        id="shopId"
        placeholder="Enter Shop ID"
        value="test-shop-123"
      />
      <button onclick="joinShop()">Join Shop</button>
      <button onclick="leaveShop()">Leave Shop</button>

      <h3>Simulate Events:</h3>
      <button onclick="updateToken()">Update Token</button>
      <button onclick="newCustomer()">New Customer</button>
      <button onclick="resetQueue()">Reset Queue</button>

      <h3>Event Log:</h3>
      <div id="log" class="log"></div>

      <button onclick="clearLog()">Clear Log</button>
    </div>

    <script>
      const socket = io("http://localhost:5000");
      let currentShopId = null;

      socket.on("connect", () => {
        log("✅ Connected to Socket.IO server");
        updateStatus(true);
      });

      socket.on("disconnect", () => {
        log("❌ Disconnected from server");
        updateStatus(false);
      });

      socket.on("joined-shop", (data) => {
        log("🏪 Joined shop: " + JSON.stringify(data));
      });

      socket.on("left-shop", (data) => {
        log("🚪 Left shop: " + JSON.stringify(data));
      });

      socket.on("token-updated", (data) => {
        log("📢 TOKEN UPDATED: " + JSON.stringify(data));
      });

      socket.on("customer-joined", (data) => {
        log("👤 CUSTOMER JOINED: " + JSON.stringify(data));
      });

      socket.on("queue-reset", (data) => {
        log("🔄 QUEUE RESET: " + JSON.stringify(data));
      });

      socket.on("error", (error) => {
        log("⚠️ Error: " + JSON.stringify(error));
      });

      function joinShop() {
        currentShopId = document.getElementById("shopId").value;
        socket.emit("join-shop", currentShopId);
        log("➡️ Joining shop: " + currentShopId);
      }

      function leaveShop() {
        if (currentShopId) {
          socket.emit("leave-shop", currentShopId);
          log("➡️ Leaving shop: " + currentShopId);
        }
      }

      function updateToken() {
        if (!currentShopId) return alert("Join a shop first!");
        socket.emit("token-updated", {
          shopId: currentShopId,
          currentToken: Math.floor(Math.random() * 10) + 1,
          totalTokens: Math.floor(Math.random() * 20) + 5,
        });
        log("➡️ Sent token update");
      }

      function newCustomer() {
        if (!currentShopId) return alert("Join a shop first!");
        socket.emit("customer-joined", {
          shopId: currentShopId,
          customer: {
            tokenNumber: Math.floor(Math.random() * 50),
            name: "Test Customer",
          },
        });
        log("➡️ Sent new customer event");
      }

      function resetQueue() {
        if (!currentShopId) return alert("Join a shop first!");
        socket.emit("queue-reset", { shopId: currentShopId });
        log("➡️ Sent queue reset");
      }

      function log(message) {
        const logDiv = document.getElementById("log");
        const time = new Date().toLocaleTimeString();
        logDiv.innerHTML += `[${time}] ${message}\n`;
        logDiv.scrollTop = logDiv.scrollHeight;
      }

      function clearLog() {
        document.getElementById("log").innerHTML = "";
      }

      function updateStatus(connected) {
        const statusDiv = document.getElementById("status");
        if (connected) {
          statusDiv.className = "status connected";
          statusDiv.innerHTML = "✅ Connected to Socket.IO";
        } else {
          statusDiv.className = "status disconnected";
          statusDiv.innerHTML = "❌ Disconnected";
        }
      }
    </script>
  </body>
</html>
```

**Open it:**

```powershell
start test-socket.html
```

**Test Flow:**

1. Enter a shop ID (or use default)
2. Click "Join Shop"
3. Click "Update Token" - you should see events in the log
4. Open test page in another browser tab and join same shop
5. Click buttons in one tab - events appear in both tabs! ✨

---

## 📱 Test 7: Scan QR Code with Phone

1. Register a shop (Test 1 or use test-qr.html)
2. Display the QR code on your computer screen
3. Open camera app on your phone
4. Point camera at QR code
5. Should see notification to open URL
6. Tap it → opens `http://localhost:3000/queue/SHOP_ID`

**⚠️ Note:** Your phone must be on same WiFi network as your computer!

**Alternative:** Upload QR to https://webqr.com/ to test scanning

---

## 🔍 Test 8: Database Check

### Check if shop was saved to MongoDB:

```powershell
# Using MongoDB Compass (GUI)
# 1. Download: https://www.mongodb.com/try/download/compass
# 2. Connect with your MONGO_URI
# 3. Look for "queue-ease" database → "shops" collection

# OR using mongo shell (if installed)
mongosh "YOUR_MONGO_URI"
use queue-ease
db.shops.find().pretty()
```

---

## ✅ Complete Test Checklist

Run through this checklist:

- [ ] Register shop → Get `success: true`
- [ ] Login → Get JWT token
- [ ] See QR code in response → Base64 string starting with `data:image/png`
- [ ] Open test-qr.html → See QR code image
- [ ] Scan QR with phone → Opens correct URL
- [ ] Socket.IO test → See "Connected" status
- [ ] Frontend running → All pages load
- [ ] Open customer view → See queue interface
- [ ] Open dashboard → See admin panel

---

## 🐛 Quick Troubleshooting

### Backend not responding:

```powershell
# Check if running
curl http://localhost:5000

# Restart
npm run dev
```

### Frontend not loading:

```powershell
cd ..\Frontend
npm run dev
```

### Can't connect from phone:

```powershell
# Find your computer's local IP
ipconfig | Select-String "IPv4"

# Use that IP instead of localhost:
# Example: http://192.168.1.5:3000
```

---

## 📊 Expected Test Results Summary

| Test          | Expected Result           | Time    |
| ------------- | ------------------------- | ------- |
| Register Shop | `success: true` + QR code | ~2s     |
| Login         | JWT token returned        | ~1s     |
| Get Shop      | Shop data with QR         | <1s     |
| View QR       | Image displays            | instant |
| Socket.IO     | Connected + events work   | <1s     |
| Frontend      | All pages load            | instant |
| Phone Scan    | Opens queue page          | instant |

---

## 🎉 You're Ready!

Your system is fully operational when:

- ✅ Backend responds to API calls
- ✅ QR codes generate successfully
- ✅ Socket.IO connects
- ✅ Frontend displays

**Next:** Start building your shop management features! 🚀
