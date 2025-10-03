# 🚀 Deployment Guide - Universal Knowledge Synthesizer

## 📋 Prerequisites

Before deploying, ensure you have:
- Google Cloud account with billing enabled
- Fivetran account with API access
- Elastic Cloud account (or self-hosted cluster)
- Python 3.9+ installed
- Docker installed

## 🔧 Quick Start (Local Development)

### 1. Clone and Setup
```bash
git clone https://github.com/AEGNTIC/universal-knowledge-synthesizer.git
cd universal-knowledge-synthesizer
```

### 2. Install Dependencies
```bash
pip install -r requirements.txt
```

### 3. Configure Environment
```bash
cp .env.example .env
# Edit .env with your API keys and configurations
```

### 4. Run Local Demo
```bash
python demo.py
```

## ☁️ Google Cloud Deployment

### 1. Google Cloud Setup
```bash
# Install Google Cloud SDK
gcloud auth login
gcloud config set project YOUR_PROJECT_ID

# Enable required APIs
gcloud services enable \
  aiplatform.googleapis.com \
  bigquery.googleapis.com \
  cloudbuild.googleapis.com \
  run.googleapis.com
```

### 2. Deploy to Cloud Run
```bash
# Build and deploy
gcloud builds submit --tag gcr.io/YOUR_PROJECT_ID/universal-knowledge-synthesizer
gcloud run deploy universal-knowledge-synthesizer \
  --image gcr.io/YOUR_PROJECT_ID/universal-knowledge-synthesizer \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --memory 4Gi \
  --cpu 2
```

### 3. Configure Environment Variables
```bash
gcloud run services update universal-knowledge-synthesizer \
  --update-env-vars \
  GOOGLE_CLOUD_PROJECT=YOUR_PROJECT_ID,\
  ELASTIC_CLOUD_ID=your-elastic-cloud-id,\
  ELASTIC_API_KEY=your-elastic-api-key,\
  FIVETRAN_API_KEY=your-fivetran-api-key
```

## 🔄 Data Pipeline Setup

### 1. Fivetran Configuration
1. Create a new Fivetran account at https://fivetran.com
2. Generate API key from dashboard
3. Configure universal connector in `data-ingestion/universal_connector.py`

### 2. Elastic Cloud Setup
1. Create Elastic Cloud deployment at https://cloud.elastic.co
2. Note your Cloud ID and generate API key
3. Configure in `knowledge-graph/knowledge_engine.py`

### 3. Vertex AI Setup
1. Enable Vertex AI API in Google Cloud Console
2. Create service account with necessary permissions
3. Configure in `ai-agents/agent_orchestrator.py`

## 🐳 Docker Deployment

### Build Image
```bash
docker build -t universal-knowledge-synthesizer .
```

### Run Container
```bash
docker run -p 8080:8080 \
  -e GOOGLE_CLOUD_PROJECT=your-project \
  -e ELASTIC_CLOUD_ID=your-elastic-id \
  -e ELASTIC_API_KEY=your-elastic-key \
  universal-knowledge-synthesizer
```

## 🔐 Environment Variables

Create a `.env` file with:
```env
# Google Cloud
GOOGLE_CLOUD_PROJECT=your-project-id
GOOGLE_APPLICATION_CREDENTIALS=path/to/service-account.json

# Elastic
ELASTIC_CLOUD_ID=your-cloud-id
ELASTIC_API_KEY=your-api-key
ELASTIC_INDEX=knowledge-synthesizer

# Fivetran
FIVETRAN_API_KEY=your-api-key
FIVETRAN_GROUP_ID=your-group-id

# Vertex AI
VERTEX_AI_PROJECT=your-project
VERTEX_AI_LOCATION=us-central1
```

## 📊 Monitoring & Scaling

### Cloud Monitoring
```bash
# View logs
gcloud logging read "resource.type=cloud_run_revision"

# Monitor performance
gcloud monitoring dashboards create --config-from-file=dashboard.yaml
```

### Auto-scaling
- Cloud Run automatically scales based on traffic
- Configure minimum/maximum instances in deployment
- Set CPU and memory limits appropriately

## 🚨 Troubleshooting

### Common Issues
1. **API Quotas**: Check Google Cloud quotas for Vertex AI
2. **Memory Limits**: Increase Cloud Run memory to 4Gi+ for large datasets
3. **Cold Starts**: Use minimum instances > 0 for production
4. **Data Ingestion**: Monitor Fivetran connector logs

### Debug Commands
```bash
# Check service status
gcloud run services describe universal-knowledge-synthesizer

# View recent logs
gcloud logging read "resource.type=cloud_run_revision AND resource.labels.service_name=universal-knowledge-synthesizer" --limit=50

# Test API endpoint
curl https://your-service-url.a.run.app/health
```

## 🔄 CI/CD Pipeline

### GitHub Actions Example
Create `.github/workflows/deploy.yml`:
```yaml
name: Deploy to Cloud Run
on:
  push:
    branches: [ main ]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: google-github-actions/deploy-cloudrun@main
        with:
          service: universal-knowledge-synthesizer
          image: gcr.io/${{ secrets.GCP_PROJECT }}/universal-knowledge-synthesizer
          credentials: ${{ secrets.GCP_SA_KEY }}
```

## 📞 Support

For deployment issues or questions:
- Create issue: https://github.com/AEGNTIC/universal-knowledge-synthesizer/issues
- Email: support@ae.ltd
- Documentation: https://docs.ae.ltd

---

**Built with ❤️ by Team AEGNTIC.ai | ruthlessly supported by ae.ltd**
