#!/bin/bash

# S3 Deployment Script for React App
# Usage: ./deploy.sh

set -e

echo "🚀 Starting deployment process..."

# Load environment variables
if [ -f .env ]; then
    export $(cat .env | grep -v '^#' | xargs)
fi

# Check if bucket name is set
if [ -z "$VITE_S3_BUCKET_NAME" ]; then
    echo "❌ Error: VITE_S3_BUCKET_NAME is not set in .env file"
    exit 1
fi

BUCKET_NAME=$VITE_S3_BUCKET_NAME
REGION=${VITE_AWS_REGION:-us-east-1}

echo "📦 Building application..."
npm run build

echo "🗑️  Cleaning up old files from S3..."
aws s3 rm s3://$BUCKET_NAME --recursive --exclude "uploads/*"

echo "⬆️  Uploading new files to S3..."
aws s3 sync dist/ s3://$BUCKET_NAME \
    --delete \
    --exclude "uploads/*" \
    --cache-control "public, max-age=31536000" \
    --metadata-directive REPLACE

echo "🔧 Setting content types..."
# HTML files - no cache
aws s3 cp s3://$BUCKET_NAME s3://$BUCKET_NAME \
    --exclude "*" \
    --include "*.html" \
    --recursive \
    --content-type "text/html; charset=utf-8" \
    --cache-control "no-cache, no-store, must-revalidate" \
    --metadata-directive REPLACE

# JavaScript files
aws s3 cp s3://$BUCKET_NAME s3://$BUCKET_NAME \
    --exclude "*" \
    --include "*.js" \
    --recursive \
    --content-type "application/javascript; charset=utf-8" \
    --cache-control "public, max-age=31536000" \
    --metadata-directive REPLACE

# CSS files
aws s3 cp s3://$BUCKET_NAME s3://$BUCKET_NAME \
    --exclude "*" \
    --include "*.css" \
    --recursive \
    --content-type "text/css; charset=utf-8" \
    --cache-control "public, max-age=31536000" \
    --metadata-directive REPLACE

# SVG files
aws s3 cp s3://$BUCKET_NAME s3://$BUCKET_NAME \
    --exclude "*" \
    --include "*.svg" \
    --recursive \
    --content-type "image/svg+xml" \
    --cache-control "public, max-age=31536000" \
    --metadata-directive REPLACE

echo "✅ Deployment complete!"
echo "🌐 Your app is available at:"
echo "   http://$BUCKET_NAME.s3-website-$REGION.amazonaws.com"
echo ""
echo "💡 Tip: For HTTPS, consider using CloudFront distribution"