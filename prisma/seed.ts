import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('Starting seed...')

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 10)
  const admin = await prisma.user.upsert({
    where: { phone: '254700000000' },
    update: {},
    create: {
      phone: '254700000000',
      email: 'admin@farmlink.com',
      name: 'Admin User',
      password: adminPassword,
      role: 'ADMIN',
      userType: 'ADMIN',
      isVerified: true,
      isActive: true,
      county: 'Nairobi',
      location: 'Nairobi',
    },
  })
  console.log('Created admin user:', admin.id)

  // Create sample farmer
  const farmerPassword = await bcrypt.hash('farmer123', 10)
  const farmer = await prisma.user.upsert({
    where: { phone: '254711111111' },
    update: {},
    create: {
      phone: '254711111111',
      email: 'farmer@farmlink.com',
      name: 'John Farmer',
      password: farmerPassword,
      role: 'FARMER',
      userType: 'FARMER',
      isVerified: true,
      isActive: true,
      county: 'Kiambu',
      location: 'Kiambu Town',
      address: '123 Farm Road',
    },
  })
  console.log('Created farmer:', farmer.id)

  // Create sample buyer
  const buyerPassword = await bcrypt.hash('buyer123', 10)
  const buyer = await prisma.user.upsert({
    where: { phone: '254722222222' },
    update: {},
    create: {
      phone: '254722222222',
      email: 'buyer@farmlink.com',
      name: 'Jane Buyer',
      password: buyerPassword,
      role: 'BUYER',
      userType: 'BUYER',
      isVerified: true,
      isActive: true,
      county: 'Nairobi',
      location: 'Westlands',
    },
  })
  console.log('Created buyer:', buyer.id)

  // Create sample products
  const products = [
    {
      name: 'Maize Seeds - Hybrid',
      description: 'High-yield hybrid maize seeds suitable for Kenyan climate',
      category: 'SEED' as const,
      price: 500,
      unit: 'kg',
      stock: 100,
      farmerId: farmer.id,
    },
    {
      name: 'NPK Fertilizer',
      description: 'Balanced NPK fertilizer for optimal crop growth',
      category: 'FERTILIZER' as const,
      price: 3500,
      unit: 'bag',
      stock: 50,
      farmerId: farmer.id,
    },
    {
      name: 'Tomato Seeds',
      description: 'Premium tomato seeds, disease-resistant variety',
      category: 'SEED' as const,
      price: 800,
      unit: 'packet',
      stock: 200,
      farmerId: farmer.id,
    },
    {
      name: 'Organic Compost',
      description: 'Rich organic compost for sustainable farming',
      category: 'FERTILIZER' as const,
      price: 2500,
      unit: 'bag',
      stock: 75,
      farmerId: farmer.id,
    },
  ]

  for (const product of products) {
    // Check if product exists
    const existing = await prisma.product.findFirst({
      where: {
        name: product.name,
        farmerId: farmer.id,
      },
    })

    if (!existing) {
      const created = await prisma.product.create({
        data: product,
      })
      console.log('Created product:', created.name)
    } else {
      console.log('Product already exists:', product.name)
    }
  }

  // Create sample marketplace listings
  const supplyListing = await prisma.marketplaceListing.create({
    data: {
      userId: farmer.id,
      type: 'SUPPLY',
      title: 'Fresh Maize Available',
      description: 'High-quality maize ready for harvest',
      productName: 'Maize',
      quantity: 5000,
      unit: 'kg',
      pricePerUnit: 50,
      location: 'Kiambu Town',
      county: 'Kiambu',
      status: 'ACTIVE',
    },
  })
  console.log('Created supply listing:', supplyListing.id)

  const demandListing = await prisma.marketplaceListing.create({
    data: {
      userId: buyer.id,
      type: 'DEMAND',
      title: 'Looking for Fresh Vegetables',
      description: 'Need fresh vegetables for restaurant',
      productName: 'Vegetables',
      quantity: 200,
      unit: 'kg',
      pricePerUnit: 100,
      location: 'Westlands',
      county: 'Nairobi',
      status: 'ACTIVE',
    },
  })
  console.log('Created demand listing:', demandListing.id)

  console.log('Seed completed successfully!')
}

main()
  .catch((e) => {
    console.error('Seed error:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

