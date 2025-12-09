# Strava Fitness Compare

A web application to track and visualize your fitness progress over time using Strava data.

## Features

- 🏃 **Connect with Strava** - OAuth integration for secure authentication
- 📊 **Track Progress** - Visualize your fitness trends with interactive charts
- ⚡ **Compare Performance** - Compare time periods to see improvements
- 🎯 **Detailed Analytics** - Insights into pace, distance, elevation, and heart rate

## Tech Stack

- **Next.js 16** - React framework with App Router
- **TypeScript** - Type-safe development
- **Prisma 7** - Database ORM with PostgreSQL
- **NextAuth.js v4** - Authentication with Strava OAuth
- **TanStack Query v5** - Data fetching and caching
- **Tailwind CSS v4** - Utility-first styling
- **Recharts** - Data visualization
- **Framer Motion** - Animations

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- PostgreSQL database (or use Vercel Postgres)
- Strava API credentials

### Setup

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd strava-compare
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   ```

   Then edit `.env.local` and fill in your values:
   - `DATABASE_URL`: Your PostgreSQL connection string
   - `NEXTAUTH_URL`: Your app URL (http://localhost:3000 for development)
   - `NEXTAUTH_SECRET`: Generate with `openssl rand -base64 32`
   - `STRAVA_CLIENT_ID` and `STRAVA_CLIENT_SECRET`: Get from [Strava API settings](https://www.strava.com/settings/api)

4. **Create a Strava API Application**
   - Go to https://www.strava.com/settings/api
   - Create a new application
   - Set Authorization Callback Domain to `localhost` (for development)
   - Copy the Client ID and Client Secret to your `.env.local`

5. **Set up the database**
   ```bash
   npm run prisma:generate
   npm run prisma:push
   ```

6. **Run the development server**
   ```bash
   npm run dev
   ```

7. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## Production Deployment on Vercel

### Step 1: Create a Strava API Application

1. Go to [https://www.strava.com/settings/api](https://www.strava.com/settings/api)
2. Click **"Create an App"** or use an existing one
3. Fill in the required information:
   - **Application Name**: "Strava Compare" (or your choice)
   - **Category**: Choose appropriate category
   - **Club**: Optional
   - **Website**: Your production URL (you'll update this after deploying to Vercel)
   - **Authorization Callback Domain**: `your-app.vercel.app` (you'll get this from Vercel)
4. Save the **Client ID** and **Client Secret** - you'll need these for environment variables

### Step 2: Push Your Code to GitHub

```bash
git add .
git commit -m "Initial commit: Strava Compare app"
git branch -M main
git remote add origin https://github.com/yourusername/strava-compare.git
git push -u origin main
```

### Step 3: Deploy to Vercel

1. **Go to [vercel.com](https://vercel.com)** and sign in with GitHub
2. Click **"Add New Project"**
3. **Import your GitHub repository**
   - Select the `strava-compare` repository
   - Vercel will auto-detect Next.js settings
4. **Configure your project**:
   - **Framework Preset**: Next.js (auto-detected)
   - **Root Directory**: `./` (default)
   - **Build Command**: `npm run build` (default)
   - **Output Directory**: `.next` (default)

### Step 4: Set Up Vercel Postgres Database

1. In your Vercel project dashboard, go to the **"Storage"** tab
2. Click **"Create Database"**
3. Select **"Postgres"**
4. Choose your database region (pick one closest to your users)
5. Click **"Create"**
6. Vercel will automatically add the `DATABASE_URL` environment variable to your project

### Step 5: Configure Environment Variables

1. In your Vercel project, go to **Settings → Environment Variables**
2. Add the following variables:

```bash
# NextAuth Configuration
NEXTAUTH_URL=https://your-app.vercel.app  # Your actual Vercel URL
NEXTAUTH_SECRET=your-generated-secret-here  # Generate with: openssl rand -base64 32

# Strava OAuth Credentials (from Step 1)
STRAVA_CLIENT_ID=your_strava_client_id
STRAVA_CLIENT_SECRET=your_strava_client_secret
```

**Important Notes:**
- `NEXTAUTH_URL`: Use your actual Vercel deployment URL (e.g., `https://strava-compare.vercel.app`)
- `NEXTAUTH_SECRET`: Generate a secure random string:
  ```bash
  openssl rand -base64 32
  ```
- `DATABASE_URL`: Automatically added by Vercel Postgres (don't add manually)

3. Set environment variables for **Production**, **Preview**, and **Development** (or just Production)

### Step 6: Update Strava API Callback Domain

1. Go back to [Strava API Settings](https://www.strava.com/settings/api)
2. Update your application:
   - **Website**: `https://your-app.vercel.app`
   - **Authorization Callback Domain**: `your-app.vercel.app` (without https://)
3. Click **"Update"**

### Step 7: Initialize the Database

After your first deployment:

1. In Vercel, go to your project → **Settings → Environment Variables**
2. Copy the `DATABASE_URL` value
3. In your local terminal, temporarily set the DATABASE_URL:
   ```bash
   export DATABASE_URL="your-vercel-postgres-url"
   ```
4. Run Prisma migrations:
   ```bash
   npx prisma db push
   ```

**Alternative Method** (using Vercel CLI):
```bash
# Install Vercel CLI
npm i -g vercel

# Link to your project
vercel link

# Pull environment variables
vercel env pull .env.local

# Run migrations
npx prisma db push
```

### Step 8: Deploy and Test

1. **Trigger a new deployment**:
   - Push any change to your main branch, or
   - In Vercel dashboard, go to **Deployments → Redeploy**

2. **Test your production app**:
   - Visit `https://your-app.vercel.app`
   - Click **"Connect with Strava"**
   - Authorize the app
   - You should be redirected to your dashboard!

### Step 9: Set Up Custom Domain (Optional)

1. In Vercel project, go to **Settings → Domains**
2. Add your custom domain (e.g., `strava-compare.com`)
3. Follow Vercel's DNS configuration instructions
4. Update `NEXTAUTH_URL` environment variable to use your custom domain
5. Update Strava API callback domain to match

## Troubleshooting Production Issues

### Issue: OAuth Redirect URI Mismatch

**Error**: "Redirect URI mismatch" when authenticating

**Solution**:
1. Ensure `NEXTAUTH_URL` matches your actual deployment URL
2. Ensure Strava callback domain is set correctly (without `https://`)
3. Redeploy after changing environment variables

### Issue: Database Connection Failed

**Error**: "Can't reach database server"

**Solution**:
1. Verify `DATABASE_URL` is set correctly
2. Ensure database was created in Vercel Storage
3. Check if Prisma schema was pushed: `npx prisma db push`

### Issue: Activities Not Syncing

**Error**: API errors when syncing activities

**Solution**:
1. Check Strava API credentials are correct
2. Verify token refresh is working (check Vercel logs)
3. Ensure database schema is up to date

### Issue: Build Fails

**Error**: Build fails during deployment

**Solution**:
1. Check Vercel deployment logs
2. Ensure all dependencies are in `package.json`
3. Run `npm run build` locally to test
4. Check TypeScript errors with `npm run lint`

## Viewing Logs

To debug issues in production:

1. Go to Vercel project → **Deployments**
2. Click on a deployment → **View Function Logs**
3. Filter by errors or search for specific issues

## Monitoring

Vercel provides built-in monitoring:
- **Analytics**: Track page views and Web Vitals
- **Speed Insights**: Monitor performance
- **Logs**: Real-time function execution logs

## Project Structure

```
strava-compare/
├── app/                      # Next.js App Router
│   ├── api/                  # API routes
│   │   ├── auth/            # NextAuth endpoints
│   │   └── strava/          # Strava API endpoints
│   ├── dashboard/           # Dashboard page
│   ├── compare/             # Comparison page
│   ├── layout.tsx           # Root layout
│   ├── page.tsx             # Landing page
│   └── providers.tsx        # Client providers
├── components/              # React components
│   ├── ui/                  # Reusable UI components
│   ├── auth/                # Authentication components
│   ├── dashboard/           # Dashboard components
│   ├── charts/              # Chart components
│   └── comparison/          # Comparison components
├── lib/                     # Utility libraries
│   ├── prisma.ts           # Prisma client
│   ├── auth.ts             # NextAuth config
│   └── strava/             # Strava API client
├── prisma/                  # Database schema
│   └── schema.prisma
└── types/                   # TypeScript types
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run prisma:generate` - Generate Prisma client
- `npm run prisma:push` - Push schema to database
- `npm run prisma:studio` - Open Prisma Studio

## Environment Variables

See `.env.example` for all required environment variables.

## License

MIT

## Contributing

Contributions are welcome! Please open an issue or submit a pull request.
