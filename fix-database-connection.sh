#!/bin/bash

echo "🔧 FarmLink Database Connection Fixer"
echo "======================================"
echo ""

# Check if .env.local exists
if [ ! -f .env.local ]; then
    echo "📝 Creating .env.local file..."
    
    # Check if .env exists and copy DATABASE_URL from it
    if [ -f .env ]; then
        echo "Found .env file, checking for DATABASE_URL..."
        DB_URL=$(grep "^DATABASE_URL=" .env | head -1 | cut -d'=' -f2- | tr -d '"' | tr -d "'")
        if [ ! -z "$DB_URL" ]; then
            echo "Found DATABASE_URL in .env"
        fi
    fi
    
    # Create .env.local with template
    cat > .env.local << 'ENVEOF'
# Database
# For MongoDB Atlas (recommended):
# DATABASE_URL="mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/farmlink?retryWrites=true&w=majority"
# 
# For Local MongoDB:
DATABASE_URL="mongodb://localhost:27017/farmlink?retryWrites=true&w=majority"

# NextAuth
NEXTAUTH_URL="http://localhost:3200"
NEXTAUTH_SECRET="change-this-to-a-random-secret-in-production"

# Add other environment variables as needed
ENVEOF
    
    echo "✅ Created .env.local with local MongoDB connection"
    echo ""
    echo "⚠️  Please update DATABASE_URL in .env.local with your actual MongoDB connection string"
    echo ""
else
    echo "✅ .env.local already exists"
    echo ""
fi

# Check DATABASE_URL format
if [ -f .env.local ]; then
    DB_URL=$(grep "^DATABASE_URL=" .env.local | head -1 | cut -d'=' -f2- | tr -d '"' | tr -d "'")
    
    if [ -z "$DB_URL" ]; then
        echo "❌ DATABASE_URL not found in .env.local"
        echo "Please add your MongoDB connection string"
    else
        echo "📋 Current DATABASE_URL format:"
        # Mask password in output
        MASKED_URL=$(echo "$DB_URL" | sed 's/:[^:@]*@/:***@/')
        echo "   $MASKED_URL"
        echo ""
        
        # Check for common issues
        if [[ "$DB_URL" == *"www.tendawifi.com"* ]]; then
            echo "⚠️  WARNING: Connection string contains 'www.tendawifi.com'"
            echo "   This might be causing DNS issues. Please check your connection string."
        fi
        
        if [[ "$DB_URL" != "mongodb"* ]]; then
            echo "⚠️  WARNING: DATABASE_URL doesn't start with 'mongodb'"
            echo "   Connection string format might be incorrect"
        fi
        
        if [[ "$DB_URL" == *"localhost"* ]] || [[ "$DB_URL" == *"127.0.0.1"* ]]; then
            echo "ℹ️  Using local MongoDB"
            echo "   Make sure MongoDB is running:"
            echo "   - Ubuntu/Debian: sudo systemctl start mongodb"
            echo "   - macOS: brew services start mongodb-community"
            echo "   - Docker: docker run -d -p 27017:27017 --name mongodb mongo:latest"
        fi
    fi
fi

echo ""
echo "🔍 Next steps:"
echo "1. Edit .env.local and set your DATABASE_URL"
echo "2. For MongoDB Atlas, use format:"
echo "   mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/farmlink?retryWrites=true&w=majority"
echo "3. For local MongoDB, use:"
echo "   mongodb://localhost:27017/farmlink?retryWrites=true&w=majority"
echo "4. Test connection: node test-db-connection.js"
echo "5. Push schema: npm run db:push"
echo ""

