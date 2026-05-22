# 🚀 Deployment Guide

Complete step-by-step guide to deploy your Finance App to production.

---

## Table of Contents

1. [Pre-Deployment Setup](#pre-deployment-setup)
2. [Backend Configuration](#backend-configuration)
3. [Testing Before Deployment](#testing-before-deployment)
4. [Building the App](#building-the-app)
5. [Submitting to App Stores](#submitting-to-app-stores)
6. [Post-Deployment Monitoring](#post-deployment-monitoring)
7. [Troubleshooting](#troubleshooting)

---

## Pre-Deployment Setup

### 1. Update Environment Variables

Create a `.env.production` file:

```bash
# Backend API (use production domain)
EXPO_PUBLIC_API_BASE_URL=https://api.financeapp.com/api/v1

# API Timeout
EXPO_PUBLIC_API_TIMEOUT=30000

# Optional: Analytics/Error Tracking
SENTRY_DSN=your-sentry-dsn-here
```

Or update the existing `.env`:

```bash
EXPO_PUBLIC_API_BASE_URL=https://api.financeapp.com/api/v1
```

### 2. Disable Debug Logging

Edit `src/utils/logger.ts`:

```typescript
// Production environment
const isDev = false;

// Update log levels
export const log = (message: string, data?: any) => {
  // In production, only log errors
  if (isDev) console.log(message, data);
};

export const error = (message: string, err?: any) => {
  // Always log errors in production
  console.error(message, err);
};
```

### 3. Review Security

✅ Checklist:
- [x] API endpoints use HTTPS
- [x] Sensitive data (tokens) in AsyncStorage, not localStorage
- [x] API responses don't leak sensitive info
- [x] Error messages are user-friendly (not technical)
- [x] No hardcoded credentials
- [x] No debug logging in production

---

## Backend Configuration

### 1. Verify Backend is Production-Ready

```bash
# Test backend endpoint
curl https://api.financeapp.com/api/v1/auth/verify \
  -H "Authorization: Bearer test-token"

# Should respond with error (401 invalid token)
# Not with "cannot connect" errors
```

### 2. CORS Configuration

Backend must allow your domain:

```bash
# Example backend CORS setup
CORS_ORIGINS=https://financeapp.com,app://financeapp

# For Expo: Use universal link
app://financeapp-app
```

### 3. API Rate Limiting

Backend should have:
- 100 requests/minute per user (recommended)
- 429 status code on limit exceeded
- Retry-After header with backoff time

### 4. Database Backups

Ensure backend has:
- [ ] Daily automated backups
- [ ] Backup verification/testing
- [ ] Restore procedures documented
- [ ] Disaster recovery plan

---

## Testing Before Deployment

### 1. Full Integration Test

```bash
# Clear app data and start fresh
npm run dev

# Test Login
- Email: test@example.com
- Password: testpassword

# Verify:
✓ Token is saved to AsyncStorage
✓ Token is included in API requests
✓ Dashboard loads with real data
✓ Transactions list appears
✓ Can create new transaction
✓ Can delete transaction
```

### 2. Test Error Scenarios

```typescript
// Test network error handling
import { enabledDebugging } from 'src/utils/logger';

// Temporarily modify API_CONFIG
API_CONFIG.BASE_URL = 'http://invalid-url';

// Try to make request
const { transactions, error } = useTransactions();

// Verify:
✓ Error message appears
✓ Retry button works
✓ No crashes
```

### 3. Test Token Refresh

```bash
# Simulate token expiration
1. Open DevTools
2. Go to AsyncStorage
3. Delete the token: auth_token
4. Try to load dashboard
5. Verify: Redirected to login (not crash)
```

### 4. Test Offline Mode

```bash
# Simulate offline
1. Go to DevTools Network tab
2. Set "Throttling" to "Offline"
3. Try to load data
4. Verify: Error message appears, no crash
5. Go back online
6. Verify: Auto-retry works
```

### 5. Performance Test

```bash
# Load testing (on real device if possible)
1. Open 100+ transactions
2. Scroll fast through list
3. Verify: No lag, smooth scrolling
4. Check memory: < 300MB
5. Check CPU: < 50%
```

### 6. Compatibility Test

Test on:
- [ ] iPhone 12 (iOS latest)
- [ ] iPhone SE (iOS latest)
- [ ] Android 12
- [ ] Android 13
- [ ] Android 14

---

## Building the App

### Prerequisites

```bash
# Install EAS CLI globally
npm install -g eas-cli

# Login to your Expo account
eas login

# Verify you're logged in
eas whoami
```

### Build for iOS

#### Step 1: Configure EAS

Edit or create `eas.json`:

```json
{
  "cli": {
    "version": ">= 5.0.0"
  },
  "build": {
    "production": {
      "node": "18.13.0",
      "npm": "9.6.4",
      "env": {
        "EXPO_PUBLIC_API_BASE_URL": "https://api.financeapp.com/api/v1"
      }
    }
  },
  "submit": {
    "production": {
      "ios": {
        "appleId": "your-apple-id@example.com",
        "ascAppId": "1234567890",
        "appleTeamId": "ABCDEFG123"
      }
    }
  }
}
```

#### Step 2: Build

```bash
# Build for iOS
eas build --platform ios --profile production

# Wait for build to complete (10-15 minutes)
# You'll get a build link and download URL

# Or auto-submit
eas build --platform ios --profile production --auto-submit
```

#### Step 3: TestFlight Testing (optional)

```bash
# After build completes, submit to TestFlight
eas submit --platform ios --latest

# Invite testers on App Store Connect
# Wait for TestFlight processing (< 1 hour usually)
```

### Build for Android

#### Step 1: Generate Keystore

```bash
# Only need to do this once per account
eas credentials

# Follow prompts to create keystore
# Keystore is stored securely by Expo
```

#### Step 2: Build

```bash
# Build for Android
eas build --platform android --profile production

# Wait for build to complete (10-15 minutes)

# Or auto-submit
eas build --platform android --profile production --auto-submit
```

#### Step 3: Internal Testing (optional)

```bash
# After build completes, submit to Play Store internal testing
eas submit --platform android --latest

# Go to Play Store Console -> Internal testing
# Add testers' Google accounts
# Share internal testing link
```

---

## Submitting to App Stores

### iOS App Store

#### Step 1: App Store Connect Setup

1. Login to [App Store Connect](https://appstoreconnect.apple.com)
2. Create new app
3. Fill in app information:
   - App name: "Finance App"
   - Bundle ID: `com.yourcompany.financeapp`
   - SKU: `finance-app-001`
   - Platform: iOS

#### Step 2: Version Release

```bash
# Set version in app.json
{
  "expo": {
    "version": "1.0.0",
    "ios": {
      "buildNumber": "1"
    }
  }
}

# Or update via App Store Connect
```

#### Step 3: Build Information

In App Store Connect:
- Build version: Set to your EAS build
- Privacy policy URL: https://financeapp.com/privacy
- Support URL: support@financeapp.com
- Screenshots: 5 per device size
- Description: "Manage your finances easily..."

#### Step 4: Review Settings

- Content rating: Complete questionnaire
- Age rating: 4+ (financial app)
- Export compliance: Encryption (select "No")
- Category: Finance
- Subscription: Yes/No (if using subscriptions)

#### Step 5: Submit for Review

Click "Submit for Review" button and confirm.

**Timeline:** 24-48 hours usually

### Android Play Store

#### Step 1: Google Play Console Setup

1. Login to [Google Play Console](https://play.google.com/console)
2. Create new app
3. Fill in app information:
   - App name: "Finance App"
   - Bundle ID: `com.yourcompany.financeapp`
   - Default language: English

#### Step 2: App Details

Fill in:
- **Description:** 4000 chars max
- **Screenshots:** 4-5 minimum
- **Feature graphic:** 1024x500px
- **Icon:** 512x512px
- **Category:** Finance
- **Content rating:** Complete questionnaire
- **Privacy policy:** https://financeapp.com/privacy

#### Step 3: Release Track

Create new release:
- `Testing` → Internal testing
- `Closed testing` → Limited audience
- `Open testing` → All users (beta)
- `Production` → All users (stable)

Start with `Internal testing`:

```bash
# Upload APK/AAB
1. Go to Testing -> Internal testing
2. Create new release
3. Upload APK/AAB from EAS build
4. Add release notes
5. Review and publish
```

#### Step 4: Staged Rollout (optional)

Before releasing to all users:
- Release to 5% of users
- Monitor crash rates, ratings, feedback
- Increase to 50%, then 100%

#### Step 5: Production Release

```bash
# After testing is successful
1. Go to Production
2. Create new release
3. Upload same APK/AAB
4. Copy release notes
5. Review and publish
```

**Timeline:** 2-3 hours usually (Google reviews faster than Apple)

---

## Post-Deployment Monitoring

### 1. Setup Error Tracking (Sentry)

```bash
# Install Sentry
npm install @sentry/react-native

# Initialize in App.tsx
import * as Sentry from "@sentry/react-native";

Sentry.init({
  dsn: "https://xxx@xxx.ingest.sentry.io/xxx",
  tracesSampleRate: 1.0,
  environment: "production",
});

// Wrap app with Sentry
export default Sentry.wrap(App);
```

### 2. Setup Analytics

```bash
# Install analytics
npm install expo-analytics

# Track user events
import { Analytics } from 'expo-analytics';

const analytics = new Analytics('GA-TRACKING-ID');

// Track user login
analytics.trackEvent('user_login', {
  userId: user.id,
  timestamp: new Date(),
});

// Track transaction created
analytics.trackEvent('transaction_created', {
  category: transaction.category,
  amount: transaction.amount,
});
```

### 3. Monitor Key Metrics

**Every day, check:**
- ✓ Crash rate (should be < 0.5%)
- ✓ API error rate (should be < 1%)
- ✓ Average response time (should be < 1s)
- ✓ User feedback/reviews
- ✓ Download count

**Dashboard setup:**
```bash
# Example Sentry dashboard
1. Go to Sentry dashboard
2. Create issue alert
3. Alert on: New crashes, high error rate
4. Send to: Slack/email
```

### 4. Setup Uptime Monitoring

Monitor your backend:

```bash
# Example with UptimeRobot
1. Create monitor: https://api.financeapp.com/api/v1/auth/verify
2. Check interval: 5 minutes
3. Alert on down: Email
4. Expected response: 200 (or 401 for auth endpoint)
```

### 5. Daily Health Checks

Create a checklist:

```
PRODUCTION HEALTH CHECK
Date: ______

Frontend:
☐ App store rating (check for 1-star reviews)
☐ Crash rate < 0.5% (Sentry)
☐ Error rate < 1% (Sentry)

Backend:
☐ API response time < 1s (Analytics)
☐ Database size OK
☐ Backups completed
☐ Uptime 99.9%+ (UptimeRobot)

User Feedback:
☐ No critical bug reports
☐ No user complaints
☐ Positive reviews appearing

Notes:
_____________________
```

---

## Rollback Plan

If something goes wrong:

### Immediate Actions

```bash
# 1. Check what failed
- Sentry: What errors?
- Play Store: Are new users affected?
- iOS: Is TestFlight broken?

# 2. Inform users (in-app message or social)
"We're experiencing issues. Working on fix."

# 3. Pause rollout
- Android: Reduce rollout to 1%
- iOS: Remove build from active release
```

### Rollback Steps

```bash
# For Android
1. Go to Play Store Console
2. Set rollout to 0% (pause)
3. Re-enable previous version
4. Alert users: "Issues fixed, please update"

# For iOS
1. Go to App Store Connect
2. Change active build to previous version
3. Submit new version immediately
4. Alert users via email
```

---

## Troubleshooting

### Build Fails: "Pod install error"

```bash
# Solution: Clear cache and rebuild
eas build --platform ios --clear-cache
```

### Build Succeeds but App Crashes on Launch

1. Check Sentry for crash reason
2. Check logs: `eas logs --platform ios`
3. Verify environment variables set correctly
4. Test on simulator first: `npm run dev`

### "401 Unauthorized" in Production

**Cause:** Token not being sent or backend doesn't recognize token

**Solution:**
```typescript
// Check in client.ts
if (!config.url?.includes('/auth/')) {
  const token = await AsyncStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
}
```

### App Store Review Rejected

**Common reasons:**
1. **Guideline 3.1:** App crashes or is buggy
   - Solution: Fix crashes, retest, resubmit

2. **Guideline 4.2:** Misleading metadata
   - Solution: Fix screenshots/description, resubmit

3. **Guideline 5.1.1:** Legal requirements
   - Solution: Add privacy policy, terms of service

4. **Guideline 5.2.1:** Account creation
   - Solution: Make login optional or explain why required

### Slow API Response Times

1. Check backend logs
2. Verify database is optimized
3. Check if rate limiting is kicking in
4. Increase API_CONFIG.TIMEOUT if legitimate

### High Error Rate (> 1%)

1. Check Sentry for error patterns
2. Verify all API endpoints accessible
3. Check for new client-side bugs
4. Verify database is still up
5. Check auth token refresh logic

---

## Post-Deployment Checklist

- [ ] Build completed successfully (iOS & Android)
- [ ] Tested on real devices
- [ ] Screenshots uploaded to stores
- [ ] Metadata review (description, keywords, rating)
- [ ] Privacy policy published
- [ ] Terms of service published
- [ ] Support email configured
- [ ] TestFlight beta testing completed
- [ ] Internal testing completed
- [ ] Sentry error tracking configured
- [ ] Analytics configured
- [ ] Uptime monitoring configured
- [ ] Alerts setup (Slack/email)
- [ ] Daily health check process defined
- [ ] On-call rotation planned
- [ ] Rollback plan documented

---

## Timeline Estimate

| Task | Time | Notes |
|------|------|-------|
| Setup & testing | 1-2 hours | Local testing + staging |
| Build iOS | 15 min | Build time, not including wait |
| Build Android | 15 min | Build time, not including wait |
| TestFlight wait | 1-2 hours | Apple processing |
| Internal test | 2-3 hours | Limited testing |
| App Store review | 24-48 hours | Apple review |
| Play Store review | 2-3 hours | Google review |
| Monitoring setup | 1 hour | Sentry, analytics, uptime |
| **Total** | **2-3 days** | From start to users having it |

---

## Success Indicators

After deployment, you should see:

✅ **First 24 hours:**
- App appears in app store
- Download count increases
- Positive user feedback
- Crash rate < 0.5%

✅ **First week:**
- Consistent downloads
- Good app store rating (4+ stars)
- No critical bugs reported
- API performance stable

✅ **First month:**
- Retention rate > 20%
- Positive user reviews
- Feature requests coming in
- All systems stable

---

## Getting Help

| Issue | Resource |
|-------|----------|
| Build fails | `eas logs --platform ios/android` |
| App crashes | Sentry dashboard |
| API errors | Backend logs |
| Store submission | App Store Connect help |
| General issues | QUICK_START.md troubleshooting |

---

**Deployment Guide Version:** 1.0  
**Last Updated:** May 19, 2024  
**Status:** Ready for Production

🚀 **Ready to launch? Let's do this!**
