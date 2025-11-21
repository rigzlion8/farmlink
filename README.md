# FarmLink

FarmLink is a Next.js 15 application that connects Kenyan farmers directly with buyers, eliminating middlemen and maximizing profits. The platform includes farmer registration, product catalogs, marketplace listings, payment integration (M-Pesa & Paystack), logistics management, and an admin dashboard.

## Features

- 🌾 **Farmer Registration**: Phone-based registration with profile management
- 📦 **Product Catalog**: Farmers can list seeds, fertilizers, and other agricultural inputs
- 🛒 **Ordering System**: Complete order management with inventory tracking
- 💳 **Payment Integration**: 
  - M-Pesa STK Push (Kenya)
  - Paystack (Kenya & International)
  - Secure webhook verification
- 🏪 **Marketplace**: Buyers can post demand, farmers can post supply, automatic matching
- 🚚 **Logistics Management**: Task assignment and tracking for delivery
- 📧 **Email Notifications**: Automated emails via Resend
- ☁️ **Cloudinary Integration**: Image uploads for products and profiles
- 🔐 **Google SSO**: NextAuth integration for Google sign-in
- 👨‍💼 **Admin Dashboard**: Comprehensive admin panel for platform management
- 📱 **Mobile-First Design**: Responsive UI built with Tailwind CSS

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Database**: MongoDB with Prisma ORM
- **Authentication**: NextAuth.js v5
- **State Management**: Zustand & TanStack Query
- **Payments**: M-Pesa API & Paystack API
- **File Storage**: Cloudinary
- **Email**: Resend
- **Testing**: Jest & React Testing Library

## Prerequisites

- Node.js 18+ 
- MongoDB database (local or Atlas)
- Cloudinary account
- Resend account
- M-Pesa developer account (for M-Pesa integration)
- Paystack account (for Paystack integration)
- Google OAuth credentials (for Google SSO)

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd farmlink
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   
   Create a `.env` file in the root directory:
   ```env
   # Database
   DATABASE_URL="mongodb://localhost:27017/farmlink?retryWrites=true&w=majority"

   # NextAuth
   NEXTAUTH_URL="http://localhost:3200"
   NEXTAUTH_SECRET="your-nextauth-secret-key-change-in-production"

   # Google OAuth
   GOOGLE_CLIENT_ID="your-google-client-id"
   GOOGLE_CLIENT_SECRET="your-google-client-secret"

   # Cloudinary
   CLOUDINARY_CLOUD_NAME="your-cloudinary-cloud-name"
   CLOUDINARY_API_KEY="your-cloudinary-api-key"
   CLOUDINARY_API_SECRET="your-cloudinary-api-secret"

   # Resend Email
   RESEND_API_KEY="your-resend-api-key"
   RESEND_FROM_EMAIL="noreply@farmlink.com"

   # M-Pesa (Kenya)
   MPESA_CONSUMER_KEY="your-mpesa-consumer-key"
   MPESA_CONSUMER_SECRET="your-mpesa-consumer-secret"
   MPESA_SHORTCODE="your-mpesa-shortcode"
   MPESA_PASSKEY="your-mpesa-passkey"
   MPESA_ENVIRONMENT="sandbox"
   MPESA_CALLBACK_URL="http://localhost:3200/api/webhooks/mpesa"

   # Paystack
   PAYSTACK_SECRET_KEY="your-paystack-secret-key"
   PAYSTACK_PUBLIC_KEY="your-paystack-public-key"
   PAYSTACK_MODE="test"
   PAYSTACK_WEBHOOK_SECRET="your-paystack-webhook-secret"

   # App
   APP_URL="http://localhost:3200"
   NODE_ENV="development"
   ```

4. **Set up the database**
   ```bash
   # Generate Prisma client
   npm run db:generate

   # Push schema to database
   npm run db:push

   # Seed the database
   npm run db:seed
   ```

5. **Run the development server**
   ```bash
   npm run dev
   ```

   Open [http://localhost:3200](http://localhost:3200) in your browser.

## Default Credentials

After running the seed script, you can use these test accounts:

- **Admin**: 
  - Phone: `254700000000`
  - Password: `admin123`
  - Email: `admin@farmlink.com`

- **Farmer**: 
  - Phone: `254711111111`
  - Password: `farmer123`
  - Email: `farmer@farmlink.com`

- **Buyer**: 
  - Phone: `254722222222`
  - Password: `buyer123`
  - Email: `buyer@farmlink.com`

## Project Structure

```
farmlink/
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   │   ├── auth/          # Authentication endpoints
│   │   ├── products/      # Product management
│   │   ├── orders/        # Order management
│   │   ├── marketplace/   # Marketplace endpoints
│   │   ├── logistics/     # Logistics endpoints
│   │   ├── webhooks/      # Payment webhooks
│   │   └── admin/         # Admin endpoints
│   ├── auth/              # Auth pages (signin, register)
│   ├── dashboard/         # User dashboard
│   ├── products/          # Product pages
│   ├── marketplace/       # Marketplace pages
│   └── admin/             # Admin dashboard
├── components/            # React components
├── lib/                   # Utility functions
│   ├── prisma.ts         # Prisma client
│   ├── auth.ts           # NextAuth config
│   ├── cloudinary.ts     # Cloudinary integration
│   ├── email.ts          # Email utilities
│   ├── mpesa.ts          # M-Pesa integration
│   └── paystack.ts       # Paystack integration
├── prisma/               # Prisma schema and migrations
│   ├── schema.prisma     # Database schema
│   └── seed.ts          # Seed script
├── __tests__/            # Test files
└── public/               # Static assets
```

## API Routes

### Authentication
- `POST /api/auth/register` - Register new user
- `GET/POST /api/auth/[...nextauth]` - NextAuth endpoints

### Products
- `GET /api/products` - List products (with filters)
- `POST /api/products` - Create product (farmer only)
- `GET /api/products/[id]` - Get product details
- `PUT /api/products/[id]` - Update product
- `DELETE /api/products/[id]` - Delete product

### Orders
- `GET /api/orders` - List user's orders
- `POST /api/orders` - Create new order
- `POST /api/orders/[id]/pay` - Initiate payment

### Marketplace
- `GET /api/marketplace` - List marketplace listings
- `POST /api/marketplace` - Create listing
- `POST /api/marketplace/match` - Match supply with demand

### Logistics
- `GET /api/logistics` - List logistics tasks
- `POST /api/logistics` - Create task
- `PUT /api/logistics/[id]` - Update task

### Webhooks
- `POST /api/webhooks/mpesa` - M-Pesa payment webhook
- `POST /api/webhooks/paystack` - Paystack payment webhook

### Admin
- `GET /api/admin/stats` - Get platform statistics

## Payment Integration

### M-Pesa (Sandbox Mode)
For testing, use the M-Pesa sandbox:
- Test phone: `254708374149`
- Test PIN: Use the M-Pesa test credentials

### Paystack (Test Mode)
For testing, use Paystack test mode:
- Test card: `4084084084084081`
- CVV: Any 3 digits
- Expiry: Any future date

## Testing

Run tests:
```bash
npm test
```

Run tests in watch mode:
```bash
npm run test:watch
```

## Deployment

### Vercel Deployment

1. **Push your code to GitHub**

2. **Import project to Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project"
   - Import your GitHub repository

3. **Configure environment variables**
   - Add all environment variables from your `.env` file
   - Update `NEXTAUTH_URL` and `APP_URL` to your Vercel domain
   - Update webhook URLs for M-Pesa and Paystack

4. **Deploy**
   - Vercel will automatically build and deploy
   - Run migrations: `npm run db:push` (or use Vercel CLI)

5. **Set up webhooks**
   - Update M-Pesa callback URL to: `https://your-domain.vercel.app/api/webhooks/mpesa`
   - Update Paystack webhook URL to: `https://your-domain.vercel.app/api/webhooks/paystack`

### Database Setup

For production, use MongoDB Atlas:
1. Create a cluster on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Get your connection string
3. Update `DATABASE_URL` in Vercel environment variables

## Security Considerations

- ✅ Webhook signature verification for payments
- ✅ Password hashing with bcrypt
- ✅ JWT-based session management
- ✅ Role-based access control
- ✅ Input validation with Zod
- ✅ SQL injection prevention (Prisma)
- ✅ Environment variable protection

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.

## Support

For support, email support@farmlink.com or open an issue in the repository.

## Acknowledgments

- Built for Kenyan farmers to eliminate middlemen exploitation
- Inspired by the need for direct farmer-buyer connections
- Uses modern web technologies for optimal performance
