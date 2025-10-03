#!/bin/bash

# Universal Knowledge Synthesizer - Quick Setup Script
# Team AEGNTIC.ai ruthlessly supported by ae.ltd

echo "🚀 Setting up Universal Knowledge Synthesizer..."

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 is required but not installed"
    exit 1
fi

# Create virtual environment
echo "📦 Creating virtual environment..."
python3 -m venv venv
source venv/bin/activate

# Install dependencies
echo "📚 Installing dependencies..."
pip install --upgrade pip
pip install -r requirements.txt

# Create environment file template
echo "🔧 Creating environment configuration..."
cat > .env.example << 'EOF'
# Google Cloud Configuration
GOOGLE_CLOUD_PROJECT=your-project-id
GOOGLE_APPLICATION_CREDENTIALS=path/to/service-account-key.json

# Elastic Configuration
ELASTIC_CLOUD_ID=your-elastic-cloud-id
ELASTIC_API_KEY=your-elastic-api-key

# Fivetran Configuration
FIVETRAN_API_KEY=your-fivetran-api-key
FIVETRAN_API_SECRET=your-fivetran-api-secret

# Vertex AI Configuration
VERTEX_AI_PROJECT=your-project-id
VERTEX_AI_LOCATION=us-central1

# Application Configuration
DEBUG=True
PORT=8080
EOF

echo ""
echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "1. Copy .env.example to .env and fill in your credentials"
echo "2. Run: source venv/bin/activate"
echo "3. Run: python demo.py to test the system"
echo "4. Check DEPLOYMENT.md for Google Cloud deployment"
echo ""
echo "🌐 Built by Team AEGNTIC.ai | ruthlessly supported by ae.ltd"
