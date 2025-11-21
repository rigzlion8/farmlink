# Prisma Client Fix

## Issue
Prisma 7 requires the client to be in `.prisma/client/default` but it's generated to `.prisma/client`.

## Solution

After running `npm run db:generate`, run this command to fix the path:

```bash
# Create the default directory and copy files
mkdir -p node_modules/.prisma/client/default
cd node_modules/.prisma/client
cp *.ts default/ 2>/dev/null
cp -r models default/ 2>/dev/null || true
cp -r internal default/ 2>/dev/null || true
cd ../../..
```

Or use the fix script:
```bash
./fix-prisma-client.sh
```

## Alternative: Update Prisma Schema

You can also try removing the custom output path from `prisma/schema.prisma`:

```prisma
generator client {
  provider = "prisma-client"
}
```

But Prisma 7 requires an output path, so this might not work.

## Quick Fix Command

```bash
npm run db:generate && \
mkdir -p node_modules/.prisma/client/default && \
cd node_modules/.prisma/client && \
cp *.ts default/ 2>/dev/null && \
cp -r models default/ 2>/dev/null || true && \
cp -r internal default/ 2>/dev/null || true && \
cd ../../.. && \
rm -rf .next
```

Then restart your dev server: `npm run dev`

