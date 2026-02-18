# MongoDB Atlas IP Whitelist Setup Guide

## The Problem

You're getting this error:

```
Error: Could not connect to any servers in your MongoDB Atlas cluster.
One common reason is that you're trying to access the database from an IP that isn't whitelisted.
```

This means MongoDB Atlas is blocking your connection for security reasons.

---

## Solution: Whitelist Your IP Address

### Step 1: Go to MongoDB Atlas

1. Open your browser and go to: https://cloud.mongodb.com/
2. Log in with your credentials
3. Select your project (likely named: `url-shortner-db` or similar)

### Step 2: Navigate to Network Access

1. On the left sidebar, click **"Network Access"** (under Security section)

   OR

2. Go directly to: https://cloud.mongodb.com/v2#/security/network/accessList

### Step 3: Add Your IP Address

**Option A: Add Current IP (Recommended for Development)**

1. Click the **"ADD IP ADDRESS"** button (green button)
2. Click **"ADD CURRENT IP ADDRESS"**
3. MongoDB will auto-detect your IP
4. Add a comment like: "My Development Machine"
5. Click **"Confirm"**

**Option B: Allow Access from Anywhere (Easy but Less Secure)**

1. Click the **"ADD IP ADDRESS"** button
2. In the "Access List Entry" field, enter: `0.0.0.0/0`
3. Add a comment: "Allow All IPs (Development Only)"
4. Click **"Confirm"**

⚠️ **Warning:** `0.0.0.0/0` allows connections from ANY IP address. Only use this for development!

### Step 4: Wait for Changes to Apply

- After adding, wait **30-60 seconds** for changes to propagate
- You'll see a green checkmark when it's active

### Step 5: Restart Your Server

```bash
npm run dev
```

You should now see:

```
✅ MongoDB Connected: url-shortner-db.mvd80ji.mongodb.net
```

---

## How to Check Your Current IP Address

### Windows (PowerShell):

```powershell
(Invoke-WebRequest -Uri "https://api.ipify.org").Content
```

### Windows (Command Prompt):

```cmd
curl https://api.ipify.org
```

### Any Browser:

Go to: https://whatismyipaddress.com/

---

## Troubleshooting

### Problem 1: IP Address Changed

**Symptoms:** It was working before, now it's not
**Cause:** Your ISP assigned you a new IP address (dynamic IP)
**Solution:**

- Check your current IP
- Add the new IP to Atlas whitelist
- OR use `0.0.0.0/0` for development

### Problem 2: Using VPN

**Symptoms:** Connection fails when VPN is on
**Cause:** VPN changes your IP address
**Solution:**

- Add your VPN's IP to whitelist
- OR disconnect VPN temporarily
- OR use `0.0.0.0/0`

### Problem 3: Still Can't Connect

**Check these:**

1. ✅ Is your IP whitelisted in Atlas?
2. ✅ Is your connection string correct in `.env`?
3. ✅ Are your database credentials correct?
4. ✅ Did you wait 60 seconds after adding IP?
5. ✅ Did you restart the server?

---

## Alternative: Use Local MongoDB

If you prefer not to use Atlas, you can run MongoDB locally:

### Install MongoDB Locally (Windows):

1. Download: https://www.mongodb.com/try/download/community
2. Install MongoDB Community Server
3. Update `.env`:
   ```env
   MONGO_URI=mongodb://localhost:27017/queue-ease
   ```
4. Restart server: `npm run dev`

---

## Quick Fix Commands

### Check if server is running:

```powershell
npm run dev
```

### Check your IP:

```powershell
curl https://api.ipify.org
```

### Test MongoDB connection:

```powershell
node -e "require('mongoose').connect(process.env.MONGO_URI || 'YOUR_URI').then(() => console.log('Connected!')).catch(e => console.error(e))"
```

---

## Visual Guide

### Step-by-Step Screenshots Path:

1. **https://cloud.mongodb.com/** → Login
2. **Left Sidebar** → "Network Access"
3. **Green Button** → "ADD IP ADDRESS"
4. **Click** → "ADD CURRENT IP ADDRESS"
5. **Green Button** → "Confirm"
6. **Wait** → 30-60 seconds
7. **Check** → Green checkmark appears
8. **Restart** → `npm run dev`

---

## Security Best Practices

### For Development:

- ✅ Use `0.0.0.0/0` temporarily
- ✅ Add your specific IP when possible
- ✅ Keep MongoDB credentials in `.env` (not in code)

### For Production:

- ❌ Never use `0.0.0.0/0`
- ✅ Only whitelist your server's IP
- ✅ Use environment variables
- ✅ Enable VPC peering if available
- ✅ Use MongoDB's Private Endpoint

---

## Success Indicators

When everything works, you'll see:

```
✅ MongoDB Connected: url-shortner-db.mvd80ji.mongodb.net
🔌 Socket.IO initialized
Server running in development mode on port 5000
Socket.IO ready for connections
```

No warnings, no errors! 🎉

---

## Need More Help?

- MongoDB Atlas Docs: https://www.mongodb.com/docs/atlas/security/ip-access-list/
- MongoDB Connection Issues: https://www.mongodb.com/docs/atlas/connection-issues/
- MongoDB Support: https://support.mongodb.com/

---

**Current Status After Fixes:**
✅ Removed deprecated MongoDB options (useNewUrlParser, useUnifiedTopology)
✅ Fixed duplicate index warnings in Shop model
⏳ Waiting for you to whitelist IP in MongoDB Atlas
