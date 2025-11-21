# MongoDB Atlas Connection Fix

## Current Issue

Your MongoDB Atlas connection is failing due to DNS resolution issues. The error shows:
```
no record found for Query { name: Name("_mongodb._tcp.cluster0.9em0pjh.mongodb.net.www.tendawifi.com.")
```

The DNS is incorrectly appending `www.tendawifi.com` to your cluster name, which suggests:
- Network/DNS proxy issue
- Corporate firewall interfering
- ISP DNS problems

## Solutions

### Option 1: Use Non-SRV Connection String (Recommended)

The `mongodb+srv://` format requires SRV DNS records. If your network has DNS issues, use the standard connection string instead.

**Steps:**
1. Go to MongoDB Atlas Dashboard
2. Click on your cluster → **Connect**
3. Choose **"Connect your application"**
4. Select **"Standard connection string"** (not SRV)
5. Copy the connection string (it will look like):
   ```
   mongodb://rigzadmin:password@cluster0-shard-00-00.9em0pjh.mongodb.net:27017,cluster0-shard-00-01.9em0pjh.mongodb.net:27017,cluster0-shard-00-02.9em0pjh.mongodb.net:27017/farmlink?ssl=true&replicaSet=atlas-xxxxx-shard-0&authSource=admin&retryWrites=true&w=majority
   ```
6. Update your `.env` file:
   ```env
   DATABASE_URL="mongodb://rigzadmin:password@cluster0-shard-00-00.9em0pjh.mongodb.net:27017,cluster0-shard-00-01.9em0pjh.mongodb.net:27017,cluster0-shard-00-02.9em0pjh.mongodb.net:27017/farmlink?ssl=true&replicaSet=atlas-xxxxx-shard-0&authSource=admin&retryWrites=true&w=majority"
   ```

### Option 2: Fix DNS Settings

Try using Google DNS:

**Linux/WSL:**
```bash
sudo nano /etc/resolv.conf
# Add:
nameserver 8.8.8.8
nameserver 8.8.4.4
```

**Windows:**
1. Open Network Settings
2. Change DNS to: 8.8.8.8 and 8.8.4.4

### Option 3: Use Different Network

Try connecting from:
- Mobile hotspot
- Different WiFi network
- VPN (if corporate network is blocking)

### Option 4: Use Local MongoDB (For Development)

If you just need to develop locally:

```env
DATABASE_URL="mongodb://localhost:27017/farmlink"
```

Then ensure MongoDB is running:
```bash
# Check if running
mongosh --eval "db.version()"

# Or start it
sudo systemctl start mongodb
# Or with Docker:
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

## Test Connection

After updating your connection string:

```bash
# Test connection
node test-db-connection.js

# Push schema
npm run db:push

# Seed database
npm run db:seed
```

## Verify MongoDB Atlas Settings

1. **Network Access:**
   - Go to MongoDB Atlas → Network Access
   - Add your current IP address (or `0.0.0.0/0` for development)
   - Wait a few minutes for changes to propagate

2. **Database User:**
   - Go to Database Access
   - Verify user `rigzadmin` exists
   - Check password is correct
   - Ensure user has read/write permissions

3. **Cluster Status:**
   - Ensure cluster is running (not paused)
   - Check cluster is in the correct region

## Quick Fix Script

Run this to test different connection methods:

```bash
# Test SRV connection
node -e "const {PrismaClient} = require('@prisma/client'); const p = new PrismaClient(); p.\$connect().then(() => console.log('SRV OK')).catch(e => console.log('SRV Failed:', e.message))"

# Test non-SRV (if you have the connection string)
# Update DATABASE_URL in .env first, then test
```

## Current Status

✅ Prisma Client: Generated successfully
❌ Database Connection: DNS resolution issue
⏳ Waiting for: Connection string update or DNS fix

---

**Recommended Action:** Get the non-SRV connection string from MongoDB Atlas and update your `.env` file.

