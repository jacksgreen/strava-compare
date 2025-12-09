# Deployment Checklist

Quick reference guide for deploying Strava Compare to production.

## Pre-Deployment Checklist

- [ ] Code is committed and pushed to GitHub
- [ ] All tests pass locally (`npm run build`)
- [ ] Environment variables are documented in `.env.example`

## Strava API Setup

- [ ] Create Strava API application at https://www.strava.com/settings/api
- [ ] Note down Client ID and Client Secret
- [ ] Initial callback domain can be `localhost` (will update after Vercel deployment)

## Vercel Deployment

### Initial Setup
- [ ] Sign in to Vercel with GitHub account
- [ ] Import the `strava-compare` repository
- [ ] Framework auto-detected as Next.js

### Database Setup
- [ ] Navigate to Storage tab in Vercel project
- [ ] Create new Postgres database
- [ ] Select appropriate region
- [ ] Verify `DATABASE_URL` is automatically added to environment variables

### Environment Variables
Add these in Vercel Settings → Environment Variables:

```bash
NEXTAUTH_URL=https://your-app.vercel.app
NEXTAUTH_SECRET=[generate with: openssl rand -base64 32]
STRAVA_CLIENT_ID=[from Strava API settings]
STRAVA_CLIENT_SECRET=[from Strava API settings]
```

- [ ] `NEXTAUTH_URL` set to Vercel deployment URL
- [ ] `NEXTAUTH_SECRET` generated and added
- [ ] `STRAVA_CLIENT_ID` added
- [ ] `STRAVA_CLIENT_SECRET` added
- [ ] `DATABASE_URL` exists (auto-added by Vercel Postgres)

## Post-Deployment Setup

### Update Strava API
- [ ] Go back to https://www.strava.com/settings/api
- [ ] Update **Website** to `https://your-app.vercel.app`
- [ ] Update **Authorization Callback Domain** to `your-app.vercel.app`
- [ ] Click "Update"

### Initialize Database
Choose one method:

**Method 1: Local with Vercel CLI**
```bash
npm i -g vercel
vercel link
vercel env pull .env.local
npx prisma db push
```

**Method 2: Manual**
```bash
# Copy DATABASE_URL from Vercel
export DATABASE_URL="postgresql://..."
npx prisma db push
```

- [ ] Prisma schema pushed to production database
- [ ] No errors in migration

### Testing
- [ ] Visit production URL
- [ ] Click "Connect with Strava"
- [ ] OAuth flow completes successfully
- [ ] Redirected to dashboard
- [ ] Click "Sync Activities"
- [ ] Activities appear in dashboard
- [ ] Charts render correctly
- [ ] Navigate to Compare page
- [ ] Comparison features work

### Demo Mode Testing
- [ ] Visit `https://your-app.vercel.app/?demo=true`
- [ ] Demo banner shows
- [ ] Mock data displays correctly
- [ ] All features work without authentication

## Optional: Custom Domain

- [ ] Add custom domain in Vercel Settings → Domains
- [ ] Configure DNS records as instructed by Vercel
- [ ] Update `NEXTAUTH_URL` to custom domain
- [ ] Update Strava callback domain to custom domain
- [ ] Redeploy
- [ ] Test OAuth flow with custom domain

## Monitoring Setup

- [ ] Enable Vercel Analytics
- [ ] Enable Speed Insights
- [ ] Set up error notifications (optional)
- [ ] Configure deployment notifications in GitHub

## Common Issues & Solutions

### OAuth Redirect Mismatch
✅ **Check**: `NEXTAUTH_URL` matches actual deployment URL
✅ **Check**: Strava callback domain doesn't include `https://`
✅ **Action**: Redeploy after environment variable changes

### Database Connection Error
✅ **Check**: `DATABASE_URL` exists in environment variables
✅ **Check**: Prisma schema was pushed
✅ **Action**: Run `npx prisma db push` with correct DATABASE_URL

### Build Failures
✅ **Check**: Run `npm run build` locally
✅ **Check**: All dependencies in `package.json`
✅ **Check**: No TypeScript errors

## Security Checklist

- [ ] `NEXTAUTH_SECRET` is strong and unique
- [ ] Environment variables are not committed to git
- [ ] `.env.local` is in `.gitignore`
- [ ] Strava Client Secret is kept secure
- [ ] Database credentials are not exposed

## Performance Checklist

- [ ] Images are optimized
- [ ] Database queries use proper indexes
- [ ] API routes implement rate limiting
- [ ] Charts are lazy-loaded if needed

## Production Smoke Test

After deployment, verify:

1. **Landing Page**
   - [ ] Page loads without errors
   - [ ] "Connect with Strava" button works
   - [ ] "Try Demo" link works

2. **Authentication**
   - [ ] OAuth redirects correctly
   - [ ] User is logged in after auth
   - [ ] Session persists on page reload

3. **Dashboard**
   - [ ] Stats cards display
   - [ ] Charts render
   - [ ] Activity list shows
   - [ ] Sync button functions

4. **Compare Page**
   - [ ] Time period selectors work
   - [ ] Metric buttons work
   - [ ] Comparison chart updates
   - [ ] Stats calculate correctly

5. **Navigation**
   - [ ] Header links work
   - [ ] Sign out works
   - [ ] Mobile menu works (if applicable)

## Post-Launch

- [ ] Monitor Vercel logs for errors
- [ ] Check database for successful activity syncs
- [ ] Verify rate limiting is working
- [ ] Monitor Strava API usage
- [ ] Set up uptime monitoring (optional)

## Maintenance

### Regular Tasks
- Keep dependencies updated: `npm outdated`
- Monitor Vercel usage and costs
- Check Strava API rate limit usage
- Review error logs weekly

### When Adding Features
- [ ] Test locally first
- [ ] Update environment variables if needed
- [ ] Run database migrations if schema changes
- [ ] Test in preview deployment before merging to main

## Rollback Plan

If deployment fails:

1. **Immediate**: Revert to previous deployment in Vercel
2. **Database**: Restore from Vercel Postgres backups if needed
3. **Code**: Revert git commit and redeploy

## Support Resources

- Vercel Docs: https://vercel.com/docs
- Next.js Docs: https://nextjs.org/docs
- Prisma Docs: https://www.prisma.io/docs
- Strava API Docs: https://developers.strava.com
- NextAuth Docs: https://next-auth.js.org

---

**Last Updated**: [Date]
**Deployed Version**: [Version/Commit Hash]
**Production URL**: [Your Production URL]
