# FarmLink Quick Start Guide

## Quick Setup (5 minutes)

### 1. Install Dependencies
```bash
npm install
```

### 2. Set Up Environment Variables
Copy `.env.local.example` to `.env.local` and fill in minimal required values:

**Minimum Required:**
```env
DATABASE_URL="mongodb://localhost:27017/farmlink"
NEXTAUTH_URL="http://localhost:3200"
NEXTAUTH_SECRET="generate-a-random-secret-here"
```

**For Full Functionality:**
- Add Google OAuth credentials for SSO
- Add Cloudinary credentials for image uploads
- Add Resend API key for emails
- Add M-Pesa/Paystack credentials for payments

### 3. Set Up Database
```bash
# Generate Prisma client
npm run db:generate

# Push schema to database
npm run db:push

# Seed with sample data
npm run db:seed
```

### 4. Start Development Server
```bash
npm run dev
```

Visit http://localhost:3200

## Test Accounts

After seeding:
- **Admin**: Phone `254700000000` / Password `admin123`
- **Farmer**: Phone `254711111111` / Password `farmer123`
- **Buyer**: Phone `254722222222` / Password `buyer123`

## Key Features to Test

1. **Registration**: `/auth/register` - Create new farmer/buyer account
2. **Products**: `/products` - Browse and create products (farmer only)
3. **Marketplace**: `/marketplace` - Post supply/demand listings
4. **Orders**: Create order → Pay with M-Pesa/Paystack
5. **Admin**: `/admin` - View platform statistics (admin only)

## Payment Testing

### M-Pesa Sandbox
- Use test phone: `254708374149`
- Use M-Pesa sandbox credentials from developer portal

### Paystack Test Mode
- Use test card: `4084084084084081`
- Any CVV and future expiry date

## Troubleshooting

**Database Connection Issues:**
- Ensure MongoDB is running locally or use MongoDB Atlas
- Check DATABASE_URL format

**Prisma Errors:**
- Run `npm run db:generate` after schema changes
- Run `npm run db:push` to sync schema

**Authentication Issues:**
- Ensure NEXTAUTH_SECRET is set
- Check NEXTAUTH_URL matches your app URL

## Next Steps

1. Configure payment providers (M-Pesa/Paystack)
2. Set up Cloudinary for image uploads
3. Configure Resend for email notifications
4. Deploy to Vercel (see README.md)

