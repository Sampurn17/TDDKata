# Deployment Guide

This guide covers deploying the Event Booking System with the frontend on Vercel and backend on Render.

## Architecture

- **Frontend (`client/`)**: React + Vite → Vercel
- **Backend (`server/`)**: Node.js + Express + MongoDB → Render
- **Database**: MongoDB Atlas (recommended for production)

## Prerequisites

1. MongoDB Atlas account with a cluster (or any MongoDB hosting)
2. Vercel account
3. Render account
4. GitHub repository

## Backend Deployment (Render)

### 1. Create MongoDB Atlas Cluster

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a new cluster (free tier available)
3. Create a database user with read/write permissions
4. Whitelist all IPs (`0.0.0.0/0`) or Render's IPs
5. Get your connection string: `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/<dbname>`

### 2. Deploy on Render

1. Go to [Render Dashboard](https://dashboard.render.com/)
2. Click **New** → **Web Service**
3. Connect your GitHub repository
4. Configure:
   - **Name**: `event-booking-api` (or your choice)
   - **Root Directory**: `server`
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Plan**: Free (or paid for production)

5. Add Environment Variables:
   ```
   PORT=5000
   MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/event_booking
   MONGODB_URI_TEST=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/event_booking_test
   JWT_SECRET=<generate-a-secure-32+-char-string>
   ADMIN_SECRET=<your-admin-registration-secret>
   CORS_ORIGIN=https://your-frontend.vercel.app
   NODE_ENV=production
   ```

6. Click **Create Web Service**
7. Note your backend URL (e.g., `https://event-booking-api.onrender.com`)

### 3. Seed Production Database (Optional)

After deployment, you can seed the database by running the seed script on Render:

1. Go to your Render service → **Shell** tab
2. Run: `npm run seed`

Or run locally pointing to production:
```bash
cd server
MONGODB_URI="<your-prod-uri>" npm run seed
```

## Frontend Deployment (Vercel)

### 1. Deploy on Vercel

1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Click **Add New...** → **Project**
3. Import your GitHub repository
4. Configure:
   - **Framework Preset**: Vite
   - **Root Directory**: `client`
   - **Build Command**: `npm run build` (auto-detected)
   - **Output Directory**: `dist` (auto-detected)

5. Add Environment Variables:
   ```
   VITE_API_URL=https://your-backend.onrender.com/api
   ```

6. Click **Deploy**
7. Note your frontend URL (e.g., `https://event-booking.vercel.app`)

### 2. Update Backend CORS

After getting your Vercel URL, update the backend environment variable on Render:

1. Go to Render → Your service → **Environment**
2. Update `CORS_ORIGIN` to your Vercel URL: `https://event-booking.vercel.app`
3. Save (this will trigger a redeploy)

## Local Development

### Backend (`server/`)
```bash
cd server
npm install
cp .env.example .env
# Edit .env with your local MongoDB URI and secrets
npm start
```

### Frontend (`client/`)
```bash
cd client
npm install
cp .env.example .env
# Default is http://localhost:5000/api
npm run dev
```

## Environment Variables Reference

### Backend (`server/.env`)
| Variable | Description | Example |
|----------|-------------|---------|
| `PORT` | Server port | `5000` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/event_booking` |
| `MONGODB_URI_TEST` | Test database connection | `mongodb://localhost:27017/event_booking_test` |
| `JWT_SECRET` | Secret for signing JWTs (32+ chars) | `your_secure_secret_here` |
| `ADMIN_SECRET` | Secret code for admin registration | `admin_code_123` |
| `CORS_ORIGIN` | Frontend URL for CORS | `http://localhost:5173` (dev)<br>`https://app.vercel.app` (prod) |
| `NODE_ENV` | Environment mode | `development` or `production` |

### Frontend (`client/.env`)
| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_API_URL` | Backend API base URL | `http://localhost:5000/api` (dev)<br>`https://api.render.com/api` (prod) |

## Testing Production Deployment

1. Visit your Vercel URL
2. Register a new user account
3. Browse events and test booking
4. Test admin features (if you seeded data or registered with `adminCode`)

## Troubleshooting

### CORS Errors
- Verify `CORS_ORIGIN` on Render matches your Vercel URL exactly
- Check that `credentials: true` is set in `server/src/app.js`

### 404 on Refresh (Frontend)
- Verify `client/vercel.json` exists with the rewrite rule
- Redeploy on Vercel if added after initial deployment

### Database Connection Fails
- Check MongoDB Atlas network access whitelist
- Verify connection string format and credentials
- Ensure database user has read/write permissions

### JWT/Auth Issues
- Verify `JWT_SECRET` is set on Render
- Check that tokens are stored in localStorage (inspect DevTools → Application → Local Storage)

## Security Checklist

- [ ] Strong `JWT_SECRET` (32+ characters, random)
- [ ] Strong `ADMIN_SECRET` (don't share publicly)
- [ ] MongoDB Atlas IP whitelist configured
- [ ] Environment variables set (never commit `.env` files)
- [ ] HTTPS enabled (automatic on Vercel/Render)
- [ ] `NODE_ENV=production` on backend

## Monitoring

- **Render**: Built-in logs and metrics dashboard
- **Vercel**: Built-in analytics and logs
- **MongoDB Atlas**: Performance monitoring and alerts

## Costs

- **Render Free Tier**: Web service spins down after 15 min inactivity, restarts on request (~30s delay)
- **Vercel Free Tier**: Unlimited deployments, bandwidth limits apply
- **MongoDB Atlas Free Tier**: 512 MB storage, shared cluster

For production traffic, consider paid tiers for better performance and uptime.
