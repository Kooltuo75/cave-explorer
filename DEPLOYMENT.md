# Cave Explorer - Deployment Guide

## Project Overview

**Repository**: https://github.com/Kooltuo75/cave-explorer
**Project Location**: `C:\Users\brent\OneDrive\Documents\ClaudeCode\Project 27 - Caves`
**Framework**: React + TypeScript + Vite
**Total Caves**: 339 caves from around the world

## Current Status

### Completed ✅
- ✅ Git repository initialized
- ✅ All code committed to Git
- ✅ Pushed to GitHub (https://github.com/Kooltuo75/cave-explorer)
- ✅ GitHub CLI installed and authenticated
- ✅ Vercel CLI installed

### In Progress 🚧
- 🚧 Vercel deployment (authentication pending)

## Local Development Setup

### Prerequisites
- Node.js v18 or higher
- npm or yarn
- Mapbox API token

### Running Locally

```bash
# Navigate to frontend directory
cd "C:\Users\brent\OneDrive\Documents\ClaudeCode\Project 27 - Caves\frontend"

# Install dependencies (if needed)
npm install

# Start development server
npm run dev
```

The app will be available at `http://localhost:5173`

### Environment Variables

Create a `.env` file in the `frontend` directory:

```env
VITE_MAPBOX_TOKEN=your_mapbox_token_here
```

Get your Mapbox token from: https://account.mapbox.com/

## Deployment Options

### Option 1: Vercel (Recommended - In Progress)

#### Via Vercel Website (Easiest)
1. Go to https://vercel.com
2. Sign in with your GitHub account (Kooltuo75)
3. Click "Add New Project"
4. Import `Kooltuo75/cave-explorer` repository
5. Configure project settings:
   - **Framework Preset**: Vite
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
6. Add Environment Variables:
   - `VITE_MAPBOX_TOKEN`: Your Mapbox token
7. Click "Deploy"

Vercel will automatically:
- Build your application
- Deploy to a production URL
- Set up automatic deployments on future git pushes

#### Via Vercel CLI (Alternative)
```bash
cd frontend
npx vercel login
# Authenticate via browser

npx vercel
# Follow prompts to deploy
```

### Option 2: Netlify

1. Go to https://netlify.com
2. Sign in with GitHub
3. Click "Add new site" → "Import an existing project"
4. Select GitHub → `Kooltuo75/cave-explorer`
5. Configure:
   - **Base directory**: `frontend`
   - **Build command**: `npm run build`
   - **Publish directory**: `frontend/dist`
6. Add environment variables:
   - `VITE_MAPBOX_TOKEN`: Your Mapbox token
7. Click "Deploy site"

### Option 3: GitHub Pages

```bash
cd frontend

# Install gh-pages
npm install --save-dev gh-pages

# Add to package.json scripts:
# "predeploy": "npm run build",
# "deploy": "gh-pages -d dist"

# Deploy
npm run deploy
```

Configure GitHub Pages in repository settings to use `gh-pages` branch.

## Production Build

To build the app for production locally:

```bash
cd frontend
npm run build
```

This creates a `dist` folder with optimized production files.

## Git Commands for Future Updates

### Making Changes
```bash
# Stage changes
git add .

# Commit with message
git commit -m "Your descriptive commit message"

# Push to GitHub
git push origin master
```

### Checking Status
```bash
# See what files have changed
git status

# View commit history
git log --oneline

# View remote repository info
git remote -v
```

## Important Files & Locations

### Cave Data
- **Location**: `frontend/src/data/caveData.ts`
- **Total Caves**: 339
- **Countries Covered**: USA, Mexico, France, Spain, Slovenia, Austria, New Zealand, Vietnam, China, UK, Lebanon, Hungary, Chile, Italy, Philippines, Iceland, Malaysia, Thailand, Brazil, Argentina, South Africa, Japan, South Korea, India, Indonesia, Turkey, Greece, Croatia, Romania, Oman, Laos, Australia

### Key Components
- **Map**: `frontend/src/components/CaveMap.tsx`
- **Route Planner**: `frontend/src/components/RoutePlanner.tsx`
- **3D View**: `frontend/src/components/Cave3DView.tsx`
- **Search**: `frontend/src/components/SearchPanel.tsx`
- **Weather**: `frontend/src/components/CaveWeather.tsx`
- **Equipment**: `frontend/src/components/EquipmentChecklist.tsx`
- **Emergency**: `frontend/src/components/EmergencyContacts.tsx`
- **Sharing**: `frontend/src/components/TripSharing.tsx`

## Troubleshooting

### Build Errors
If you encounter build errors:
```bash
cd frontend
rm -rf node_modules
rm package-lock.json
npm install
npm run build
```

### Missing Mapbox Token
If map doesn't load, ensure `VITE_MAPBOX_TOKEN` is set in your environment variables on the deployment platform.

### Port Already in Use
If port 5173 is in use:
```bash
# Use a different port
npm run dev -- --port 5174
```

## Next Steps

1. **Complete Vercel Deployment**:
   - Option A: Use Vercel website (recommended)
   - Option B: Complete CLI authentication

2. **Add Domain** (Optional):
   - Purchase custom domain
   - Configure in Vercel/Netlify dashboard

3. **Set Up Analytics** (Optional):
   - Google Analytics
   - Vercel Analytics
   - Plausible Analytics

4. **Enable Monitoring**:
   - Sentry for error tracking
   - LogRocket for session replay

5. **Add More Caves**:
   - Edit `frontend/src/data/caveData.ts`
   - Commit and push changes
   - Auto-deploy will update live site

## Support & Resources

- **GitHub Repository**: https://github.com/Kooltuo75/cave-explorer
- **Mapbox Docs**: https://docs.mapbox.com/
- **Vite Docs**: https://vitejs.dev/
- **React Docs**: https://react.dev/
- **Vercel Docs**: https://vercel.com/docs

## Contact

- **GitHub**: @Kooltuo75
- **Project**: Cave Explorer

---

**Last Updated**: November 2024
**Created with**: Claude Code
