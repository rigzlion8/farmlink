#!/bin/bash

echo "🔧 Fixing Prisma Client Path Issue"
echo "=================================="
echo ""

cd "$(dirname "$0")"

echo "1. Regenerating Prisma client..."
npm run db:generate

echo ""
echo "2. Creating default directory structure..."
mkdir -p node_modules/.prisma/client/default
cp -r node_modules/.prisma/client/*.ts node_modules/.prisma/client/default/ 2>/dev/null
cp -r node_modules/.prisma/client/models node_modules/.prisma/client/default/ 2>/dev/null || true
cp -r node_modules/.prisma/client/internal node_modules/.prisma/client/default/ 2>/dev/null || true

echo ""
echo "3. Clearing Next.js cache..."
rm -rf .next

echo ""
echo "✅ Prisma client fix complete!"
echo ""
echo "Now try running: npm run dev"

