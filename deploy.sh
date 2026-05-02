#!/bin/bash

# Configuration
PROJECT_ID="round-centaur-428606-q6"
REGION="us-central1"
SERVICE_NAME="election-guide"

echo "🚀 Starting deployment to Google Cloud..."

# Set Project
gcloud config set project $PROJECT_ID

# Enable APIs
echo "📡 Enabling required APIs..."
gcloud services enable run.googleapis.com \
                       cloudbuild.googleapis.com \
                       artifactregistry.googleapis.com

# Build and Deploy
echo "🛠 Building and deploying container..."
gcloud run deploy $SERVICE_NAME \
  --source . \
  --region $REGION \
  --allow-unauthenticated \
  --set-env-vars="NODE_ENV=production,ALLOWED_ORIGINS=https://${SERVICE_NAME}-$(gcloud config get-value project).a.run.app" \
  --set-secrets="JWT_SECRET=jwt-secret:latest,GOOGLE_TRANSLATE_API_KEY=google-translate-api-key:latest"

echo "✅ Deployment complete!"
gcloud run services describe $SERVICE_NAME --region $REGION --format='value(status.url)'
