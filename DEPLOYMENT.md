# Deployment Guide

## Deploying to Vercel

### Prerequisites
- GitHub account
- Vercel account (free tier works)
- MongoDB Atlas account (for production database)

### Step 1: Prepare Your Code

1. Ensure all environment variables are documented in `.env.local.example`
2. Commit and push your code to GitHub
3. Make sure `package.json` has all necessary scripts

### Step 2: Set Up MongoDB Atlas

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a new cluster (free tier available)
3. Create a database user
4. Whitelist IP addresses (or use 0.0.0.0/0 for Vercel)
5. Get your connection string

### Step 3: Deploy to Vercel

1. Go to [vercel.com](https://vercel.com)
2. Click "New Project"
3. Import your GitHub repository
4. Configure project settings:
   - Framework Preset: Next.js
   - Root Directory: ./
   - Build Command: `npm run db:generate && npm run build`
   - Install Command: `npm install`

### Step 4: Configure Environment Variables

Add all environment variables from your `.env.local`:

**Required:**
- `DATABASE_URL` - MongoDB Atlas connection string
- `NEXTAUTH_URL` - Your Vercel domain (e.g., `https://farmlink.vercel.app`)
- `NEXTAUTH_SECRET` - Generate a secure random string

**Optional but Recommended:**
- `GOOGLE_CLIENT_ID` & `GOOGLE_CLIENT_SECRET`
- `CLOUDINARY_*` variables
- `RESEND_API_KEY`
- `MPESA_*` variables
- `PAYSTACK_*` variables

### Step 5: Update Webhook URLs

After deployment, update webhook URLs:

**M-Pesa:**
- Update `MPESA_CALLBACK_URL` to: `https://your-domain.vercel.app/api/webhooks/mpesa`

**Paystack:**
- In Paystack dashboard, set webhook URL to: `https://your-domain.vercel.app/api/webhooks/paystack`

### Step 6: Run Database Migrations

After first deployment, run:
```bash
vercel env pull .env.local
npm run db:push
npm run db:seed
```

Or use Vercel CLI:
```bash
vercel db:push
vercel db:seed
```

### Step 7: Verify Deployment

1. Visit your Vercel domain
2. Test registration
3. Test product creation
4. Test payment flow (sandbox mode)

## Environment-Specific Configuration

### Development
- Use local MongoDB or MongoDB Atlas free tier
- Use sandbox/test mode for payments
- Use development API keys

### Production
- Use MongoDB Atlas production cluster
- Use production payment credentials
- Enable production API keys
- Set `NODE_ENV=production`
- Use secure `NEXTAUTH_SECRET`

## Post-Deployment Checklist

- [ ] Database migrations applied
- [ ] Seed data loaded (if needed)
- [ ] Environment variables configured
- [ ] Webhook URLs updated
- [ ] Payment providers configured
- [ ] Email service configured
- [ ] Image upload service configured
- [ ] Domain configured (if using custom domain)
- [ ] SSL certificate active
- [ ] Error monitoring set up (optional)

## Monitoring

Consider setting up:
- Vercel Analytics
- Error tracking (Sentry)
- Database monitoring (MongoDB Atlas)
- Payment webhook logs

## Rollback

If something goes wrong:
1. Go to Vercel dashboard
2. Navigate to Deployments
3. Find previous working deployment
4. Click "..." → "Promote to Production"

## Support

For deployment issues:
- Check Vercel build logs
- Check MongoDB Atlas connection
- Verify environment variables
- Check webhook endpoints

