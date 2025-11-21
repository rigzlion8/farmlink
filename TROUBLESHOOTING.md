# Troubleshooting Guide

## MongoDB Connection Issues

### Error: DNS Resolution Failed

If you see an error like:
```
Error: MongoDB error
Kind: An error occurred during DNS resolution: no record found for Query
```

This usually indicates:
1. **Malformed connection string**
2. **Network connectivity issues**
3. **Incorrect MongoDB Atlas configuration**

### Solution 1: Verify Connection String Format

Your MongoDB connection string should be in one of these formats:

**MongoDB Atlas (Recommended):**
```
mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/<database>?retryWrites=true&w=majority
```

**Local MongoDB:**
```
mongodb://localhost:27017/farmlink?retryWrites=true&w=majority
```

**MongoDB Atlas (Alternative - without SRV):**
```
mongodb://<username>:<password>@cluster0-shard-00-00.xxxxx.mongodb.net:27017,cluster0-shard-00-01.xxxxx.mongodb.net:27017,cluster0-shard-00-02.xxxxx.mongodb.net:27017/<database>?ssl=true&replicaSet=atlas-xxxxx-shard-0&authSource=admin&retryWrites=true&w=majority
```

### Solution 2: Check Your .env.local File

1. Open `.env.local` (or `.env` if that's what you're using)
2. Verify your `DATABASE_URL`:
   - No extra spaces
   - No line breaks
   - Properly escaped special characters
   - Correct username/password

Example:
```env
DATABASE_URL="mongodb+srv://myuser:mypassword@cluster0.abc123.mongodb.net/farmlink?retryWrites=true&w=majority"
```

### Solution 3: Test Connection String

Test your connection string directly:

```bash
# Install MongoDB shell (if not installed)
# Then test:
mongosh "your-connection-string-here"
```

Or use a MongoDB GUI tool like:
- MongoDB Compass
- Studio 3T
- Robo 3T

### Solution 4: Use Local MongoDB (For Development)

If you're having issues with MongoDB Atlas, use a local MongoDB:

1. **Install MongoDB locally:**
   ```bash
   # Ubuntu/Debian
   sudo apt-get install mongodb
   
   # macOS
   brew install mongodb-community
   
   # Or use Docker:
   docker run -d -p 27017:27017 --name mongodb mongo:latest
   ```

2. **Update your .env.local:**
   ```env
   DATABASE_URL="mongodb://localhost:27017/farmlink?retryWrites=true&w=majority"
   ```

3. **Start MongoDB:**
   ```bash
   # Ubuntu/Debian
   sudo systemctl start mongodb
   
   # macOS
   brew services start mongodb-community
   ```

### Solution 5: Fix MongoDB Atlas Configuration

If using MongoDB Atlas:

1. **Check Network Access:**
   - Go to MongoDB Atlas Dashboard
   - Navigate to "Network Access"
   - Add your IP address (or use `0.0.0.0/0` for development)
   - Wait a few minutes for changes to propagate

2. **Verify Database User:**
   - Go to "Database Access"
   - Ensure user exists and has correct permissions
   - Reset password if needed

3. **Get Correct Connection String:**
   - Go to "Clusters" → "Connect"
   - Choose "Connect your application"
   - Copy the connection string
   - Replace `<password>` with your actual password
   - Replace `<database>` with `farmlink`

### Solution 6: Check Network/DNS

If you're behind a corporate firewall or VPN:

1. **Try different DNS servers:**
   ```bash
   # Use Google DNS
   echo "nameserver 8.8.8.8" | sudo tee /etc/resolv.conf
   ```

2. **Check if MongoDB Atlas is accessible:**
   ```bash
   ping cluster0.xxxxx.mongodb.net
   ```

3. **Try without SRV (if SRV fails):**
   Use the non-SRV connection string format (see Solution 1)

### Solution 7: Prisma-Specific Fixes

If Prisma is having issues:

1. **Clear Prisma cache:**
   ```bash
   rm -rf node_modules/.prisma
   npm run db:generate
   ```

2. **Try db:push with force:**
   ```bash
   npx prisma db push --force-reset
   ```

3. **Check Prisma version:**
   ```bash
   npx prisma --version
   ```

### Quick Fix Script

Create a test script to verify your connection:

```bash
# test-connection.js
const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

async function test() {
  try {
    await prisma.$connect()
    console.log('✅ Connection successful!')
    await prisma.$disconnect()
  } catch (error) {
    console.error('❌ Connection failed:', error.message)
    process.exit(1)
  }
}

test()
```

Run it:
```bash
node test-connection.js
```

## Common Issues

### Issue: "Invalid connection string"
- **Fix:** Ensure connection string is wrapped in quotes in .env file
- **Fix:** Check for special characters that need escaping

### Issue: "Authentication failed"
- **Fix:** Verify username/password in connection string
- **Fix:** Check database user permissions in Atlas

### Issue: "Network timeout"
- **Fix:** Check firewall settings
- **Fix:** Verify IP whitelist in MongoDB Atlas
- **Fix:** Try different network (mobile hotspot)

### Issue: "Database not found"
- **Fix:** MongoDB will create database automatically, but ensure connection string doesn't have typos

## Still Having Issues?

1. Check Prisma logs: `npx prisma db push --verbose`
2. Check MongoDB Atlas logs in dashboard
3. Try connecting with MongoDB Compass first
4. Verify all environment variables are loaded correctly

## Need Help?

- Check MongoDB Atlas status: https://status.mongodb.com/
- Prisma docs: https://www.prisma.io/docs
- MongoDB connection string guide: https://www.mongodb.com/docs/manual/reference/connection-string/

