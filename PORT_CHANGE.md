# Port Changed to 3200

## Changes Made

The application port has been changed from **3000** to **3200** to avoid conflicts with Docker containers.

### Updated Files

1. **package.json**
   - `dev` script: `next dev -p 3200`
   - `start` script: `next start -p 3200`

2. **Environment Files**
   - `.env.local` - Updated all URLs to use port 3200
   - `.env` - Updated all URLs to use port 3200

3. **Documentation**
   - `README.md` - All references updated
   - `QUICKSTART.md` - Updated
   - `FIXED_CONNECTION.md` - Updated

4. **Test Files**
   - `__tests__/lib/mpesa.test.ts` - Updated callback URL

5. **Scripts**
   - `fix-database-connection.sh` - Updated

### Environment Variables Updated

All these variables now use port 3200:
- `NEXTAUTH_URL="http://localhost:3200"`
- `APP_URL="http://localhost:3200"`
- `MPESA_CALLBACK_URL="http://localhost:3200/api/webhooks/mpesa"`

## Running the Application

```bash
# Development
npm run dev
# Server will start on http://localhost:3200

# Production
npm run build
npm start
# Server will start on http://localhost:3200
```

## Verify Changes

Check that the server starts on the correct port:
```bash
npm run dev
# Should see: "Ready on http://localhost:3200"
```

## Notes

- Make sure port 3200 is not already in use
- Update any external services (M-Pesa, Paystack webhooks) to use the new port
- For production deployment, update environment variables accordingly

