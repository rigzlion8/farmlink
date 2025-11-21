#!/bin/bash

echo "🚀 Setting up Local MongoDB for FarmLink"
echo "========================================"
echo ""

# Check if MongoDB is already running
if command -v mongod &> /dev/null; then
    if pgrep -x "mongod" > /dev/null; then
        echo "✅ MongoDB is already running"
        exit 0
    fi
fi

# Check if Docker is available
if command -v docker &> /dev/null; then
    echo "🐳 Docker detected. Setting up MongoDB with Docker..."
    echo ""
    
    # Check if MongoDB container already exists
    if docker ps -a | grep -q "mongodb"; then
        echo "📦 MongoDB container exists"
        if docker ps | grep -q "mongodb"; then
            echo "✅ MongoDB container is already running"
        else
            echo "🔄 Starting MongoDB container..."
            docker start mongodb
            sleep 2
            if docker ps | grep -q "mongodb"; then
                echo "✅ MongoDB container started successfully"
            else
                echo "❌ Failed to start container"
            fi
        fi
    else
        echo "📦 Creating new MongoDB container..."
        docker run -d \
            --name mongodb \
            -p 27017:27017 \
            -v mongodb-data:/data/db \
            mongo:latest
        
        if [ $? -eq 0 ]; then
            echo "✅ MongoDB container created and started"
            echo "   Connection string: mongodb://localhost:27017/farmlink"
        else
            echo "❌ Failed to create container"
            exit 1
        fi
    fi
    
    echo ""
    echo "✅ MongoDB is ready!"
    echo "   Update your .env.local with:"
    echo "   DATABASE_URL=\"mongodb://localhost:27017/farmlink?retryWrites=true&w=majority\""
    
elif command -v mongod &> /dev/null; then
    echo "📦 MongoDB installed locally"
    echo ""
    
    # Try to start MongoDB based on OS
    if [[ "$OSTYPE" == "linux-gnu"* ]]; then
        echo "🔄 Starting MongoDB service (Linux)..."
        sudo systemctl start mongodb 2>/dev/null || sudo systemctl start mongod 2>/dev/null
        sudo systemctl enable mongodb 2>/dev/null || sudo systemctl enable mongod 2>/dev/null
    elif [[ "$OSTYPE" == "darwin"* ]]; then
        echo "🔄 Starting MongoDB service (macOS)..."
        brew services start mongodb-community 2>/dev/null || brew services start mongodb 2>/dev/null
    fi
    
    sleep 2
    
    if pgrep -x "mongod" > /dev/null; then
        echo "✅ MongoDB started successfully"
    else
        echo "⚠️  Could not start MongoDB automatically"
        echo "   Please start it manually:"
        echo "   - Linux: sudo systemctl start mongodb"
        echo "   - macOS: brew services start mongodb-community"
    fi
    
else
    echo "❌ MongoDB not found"
    echo ""
    echo "Please install MongoDB:"
    echo ""
    echo "Option 1: Docker (Recommended)"
    echo "  docker run -d --name mongodb -p 27017:27017 mongo:latest"
    echo ""
    echo "Option 2: Local Installation"
    echo "  Ubuntu/Debian: sudo apt-get install mongodb"
    echo "  macOS: brew install mongodb-community"
    echo ""
    exit 1
fi

echo ""
echo "🧪 Testing connection..."
sleep 2

# Test connection
if command -v mongosh &> /dev/null; then
    mongosh --eval "db.version()" --quiet > /dev/null 2>&1
    if [ $? -eq 0 ]; then
        echo "✅ Connection test successful!"
    else
        echo "⚠️  Connection test failed, but MongoDB might still be starting"
    fi
elif command -v mongo &> /dev/null; then
    mongo --eval "db.version()" --quiet > /dev/null 2>&1
    if [ $? -eq 0 ]; then
        echo "✅ Connection test successful!"
    else
        echo "⚠️  Connection test failed, but MongoDB might still be starting"
    fi
fi

echo ""
echo "📝 Next steps:"
echo "1. Update .env.local with: DATABASE_URL=\"mongodb://localhost:27017/farmlink?retryWrites=true&w=majority\""
echo "2. Run: npm run db:push"
echo "3. Run: npm run db:seed"

