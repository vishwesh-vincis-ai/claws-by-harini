#!/bin/bash

# Configuration
PROJECT_DIR="/var/www/clawsbyharini"

echo "🚀 Starting Deployment..."

cd $PROJECT_DIR

# Pull latest code
git pull origin main

# Backend
echo "📦 Installing Backend Dependencies..."
cd api
npm install --production
cd ..

# Admin Panel Build
echo "🏗️ Building Admin Panel..."
cd admin
npm install
npm run build
cd ..

# Frontend Build
echo "🏗️ Building Frontend..."
cd frontend
npm install
npm run build
cd ..

# Restart PM2 processes
echo "♻️ Restarting Processes..."
pm2 restart ecosystem.config.js --env production

echo "✅ Deployment Successful!"
