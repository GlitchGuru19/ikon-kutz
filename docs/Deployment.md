# 🚀 Vercel Deployment - IkonKutz Frontend

## 3-Minute Deploy

1. **Push to GitHub**
   ```bash
   git add .
   git commit -m "Deploy ready"
   git push origin main
   ```

2. **Vercel Dashboard**
   - Go to [vercel.com](https://vercel.com)
   - "New Project" → Import GitHub repo
   - **Framework Preset**: Vite ✅ (auto-detected)
   - **Build & Output Settings** (auto-filled):
     - Build Cmd: `npm run build`
     - Output Dir: `dist`
     - Dev Cmd: `npm run dev`
   - Deploy!

## Environment Variables
Add in Vercel Project Settings > Environment Variables:
```
VITE_API_URL=https://your-backend-api.com/api
```
(Restart deployment after adding)

## Custom Domain
Project Settings > Domains → Add your domain.

## Preview Deploys
Every PR = auto preview URL.

## Already Installed
- `@vercel/analytics` - Automatic
- Vite optimized builds

## Local Test Production Build
```bash
npm run build
npm run preview
```

**Live URL**: `https://your-project.vercel.app`

Done! Auto-deploys on every push to main.
