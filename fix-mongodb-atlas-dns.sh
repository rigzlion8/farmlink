#!/bin/bash

echo "🔧 Fixing MongoDB Atlas DNS Resolution Issue"
echo "============================================="
echo ""

echo "The error shows DNS resolution is appending 'www.tendawifi.com' to your cluster."
echo "This is likely a DNS/proxy issue on your network."
echo ""

echo "Solutions:"
echo ""
echo "1. Try using the non-SRV connection string format:"
echo "   Change from: mongodb+srv://..."
echo "   To: mongodb://..."
echo ""
echo "2. Check your network/DNS settings"
echo "   - Try a different network (mobile hotspot)"
echo "   - Check if you're behind a corporate proxy"
echo "   - Try using Google DNS (8.8.8.8)"
echo ""
echo "3. Use local MongoDB instead:"
echo "   DATABASE_URL=\"mongodb://localhost:27017/farmlink\""
echo ""

# Check current DATABASE_URL
if [ -f .env ]; then
    DB_URL=$(grep "^DATABASE_URL=" .env | head -1 | cut -d'=' -f2- | tr -d '"' | tr -d "'")
    
    if [[ "$DB_URL" == *"mongodb+srv"* ]]; then
        echo "⚠️  Current connection uses mongodb+srv (SRV format)"
        echo ""
        echo "To convert to non-SRV format, you need:"
        echo "1. Your cluster connection details from MongoDB Atlas"
        echo "2. Go to: Clusters → Connect → Connect your application"
        echo "3. Choose 'Standard connection string' instead of 'SRV connection string'"
        echo ""
        echo "Or update your .env with local MongoDB:"
        echo "DATABASE_URL=\"mongodb://localhost:27017/farmlink\""
    fi
fi

echo ""
echo "To test connection, run:"
echo "node test-db-connection.js"

