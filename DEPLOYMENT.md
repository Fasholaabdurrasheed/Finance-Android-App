# Finance App - Deployment Guide

## 📱 Deployment Platforms

Finance App supports deployment to:
1. **iOS App Store**
2. **Google Play Store (Android)**
3. **Expo Go** (for development/testing)
4. **Standalone Apps** (via EAS Build)

## 🔧 Prerequisites

### General
- Expo CLI: `npm install -g expo-cli`
- EAS CLI: `npm install -g eas-cli`
- Expo account: Create at https://expo.dev
- GitHub account (optional, for CI/CD)

### iOS Deployment
- Apple Developer Account ($99/year)
- Xcode installed
- Provisioning profiles configured
- Apple App Store access

### Android Deployment
- Google Play Developer Account ($25 one-time)
- Signing key generated
- Play Store access

## 🚀 Development Deployment

### Expo Go (Fastest)
```bash
# Start development server
npm start

# Scan QR code with Expo Go app on your phone
# Available for both iOS and Android
```

### Local Testing
```bash
# iOS Simulator
npm run ios

# Android Emulator
npm run android

# Web (for quick testing, limited features)
npm run web
```

## 📦 Building with EAS

### 1. Setup EAS Project

```bash
# Login to Expo
eas login

# Initialize EAS (if not already done)
eas build:configure

# This creates app.json and eas.json files
```

### 2. Configure Build Settings

Edit `eas.json`:
```json
{
  "build": {
    "development": {
      "distribution": "internal",
      "android": {
        "gradleCommand": ":app:assembleDebug"
      },
      "ios": {
        "buildConfiguration": "Debug"
      }
    },
    "preview": {
      "distribution": "internal"
    },
    "production": {
      "distribution": "store"
    }
  }
}
```

### 3. Build Development Version

```bash
# Build for both platforms
eas build --platform all --profile development

# Or individual platforms
eas build --platform ios --profile development
eas build --platform android --profile development

# Get QR code to download and install on device
```

### 4. Build Preview Version

```bash
# Build for internal testing
eas build --platform all --profile preview

# Build is uploaded to Expo and can be shared
```

## 🍎 iOS App Store Deployment

### Step 1: Prepare Credentials

```bash
# Let EAS manage credentials
eas credentials

# Or configure manually in app.json:
```

### Step 2: Configure iOS Settings

In `app.json`:
```json
{
  "ios": {
    "bundleIdentifier": "com.yourcompany.financeapp",
    "buildNumber": "1",
    "supportsTabletMode": true,
    "infoPlist": {
      "NSBluetooth": [],
      "UIRequireAppStoreProductReceiptValidation": false,
      "LSApplicationQueriesSchemes": ["tel", "mailto"]
    }
  }
}
```

### Step 3: Build for App Store

```bash
# Build for App Store
eas build --platform ios --profile production

# Or use submit for automatic submission
eas submit --platform ios --profile production
```

### Step 4: Submit to App Store

```bash
# Automatic submission (recommended)
eas submit --platform ios

# Manual submission via App Store Connect
# 1. Go to App Store Connect
# 2. Create new app
# 3. Upload build
# 4. Fill required information
# 5. Submit for review
```

### Step 5: App Store Review

- Apple reviews submissions within 24-48 hours
- Ensure compliance with App Store guidelines:
  - Privacy policy
  - Age rating
  - Accurate app description
  - No direct links to payment
  - No warranty disclaimers

## 🤖 Google Play Deployment

### Step 1: Create Signing Key

```bash
# Let EAS manage Android Keystore
eas credentials

# Or create manually
keytool -genkey -v -keystore ~/finance-app-key.jks \
  -keyalg RSA -keysize 2048 -validity 10000 \
  -alias finance-app-key
```

### Step 2: Configure Android Settings

In `app.json`:
```json
{
  "android": {
    "package": "com.yourcompany.financeapp",
    "versionCode": 1,
    "supportsRTL": true,
    "permissions": [
      "INTERNET",
      "CAMERA",
      "READ_EXTERNAL_STORAGE",
      "WRITE_EXTERNAL_STORAGE"
    ]
  }
}
```

### Step 3: Build for Play Store

```bash
# Build for Play Store
eas build --platform android --profile production
```

### Step 4: Submit to Google Play

```bash
# Automatic submission
eas submit --platform android

# Manual submission
# 1. Go to Google Play Console
# 2. Create new app
# 3. Upload signed APK/AAB
# 4. Fill app details
# 5. Set pricing
# 6. Submit for review
```

### Step 5: Google Play Review

- Google typically reviews within 2 hours (90% of cases)
- Check compliance with Play Store policies:
  - Privacy policy required
  - Clear description
  - Screenshots (5-8 required)
  - Feature graphic
  - Privacy policy
  - Developer name & contact

## 🔄 CI/CD Pipeline

### GitHub Actions Example

Create `.github/workflows/deploy.yml`:
```yaml
name: Deploy Finance App

on:
  push:
    branches: [main, production]
  pull_request:
    branches: [main]

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Type check
        run: npm run type-check
      
      - name: Lint
        run: npm run lint
      
      - name: Build
        run: npm run build
      
      - name: EAS Build
        if: github.event_name == 'push'
        env:
          EXPO_TOKEN: ${{ secrets.EXPO_TOKEN }}
        run: |
          npx eas-cli build --platform all --auto-submit
```

## 📊 Version Management

### Semantic Versioning
- **Major**: Breaking changes (1.0.0)
- **Minor**: New features (1.1.0)
- **Patch**: Bug fixes (1.1.1)

### Update app.json
```json
{
  "version": "1.0.0",
  "ios": {
    "buildNumber": "1"
  },
  "android": {
    "versionCode": 1
  }
}
```

## 🔐 Environment Configuration

### Production .env
```
EXPO_PUBLIC_API_BASE_URL=https://api.financeapp.com/v1
EXPO_PUBLIC_API_TIMEOUT=30000
EXPO_PUBLIC_ENV=production
EXPO_PUBLIC_ENABLE_ANALYTICS=true
EXPO_PUBLIC_ENABLE_CRASH_REPORTING=true
```

### Staging .env
```
EXPO_PUBLIC_API_BASE_URL=https://staging-api.financeapp.com/v1
EXPO_PUBLIC_ENV=staging
```

## 📈 Monitoring & Analytics

### Setup Analytics
```bash
# Install Firebase (example)
npm install @react-native-firebase/app @react-native-firebase/analytics

# Configure in app
import analytics from '@react-native-firebase/analytics';

analytics().logEvent('app_open', {
  timestamp: new Date().toISOString(),
});
```

### Crash Reporting
```bash
# Install Sentry
npm install @sentry/react-native

# Initialize
import * as Sentry from "@sentry/react-native";

Sentry.init({
  dsn: "YOUR_SENTRY_DSN",
  environment: process.env.EXPO_PUBLIC_ENV,
});
```

## 🎯 Pre-Launch Checklist

- [ ] App icon 1024x1024px (PNG)
- [ ] Splash screen configured
- [ ] Privacy policy URL ready
- [ ] Contact information
- [ ] Screenshots (minimum 5)
- [ ] App description (80 chars)
- [ ] Keywords for app store
- [ ] Testing on real devices
- [ ] All screens tested
- [ ] Error handling verified
- [ ] Performance profiled
- [ ] Battery usage optimized
- [ ] Network usage verified
- [ ] Permissions explained in privacy policy
- [ ] Compliance with app store guidelines

## 📋 App Store Submission Checklist

### iOS
- [ ] Bundle identifier matches provisioning profile
- [ ] Build number incremented
- [ ] Version number updated
- [ ] All screens localized (if needed)
- [ ] App category selected
- [ ] Content rating completed
- [ ] Terms & conditions added
- [ ] Export compliance declared

### Android
- [ ] Package name unique in Play Store
- [ ] Version code incremented
- [ ] Version name updated
- [ ] Content rating provided
- [ ] Privacy policy URL added
- [ ] App content rating filled
- [ ] Permissions justified
- [ ] Target API level current

## 🚨 Troubleshooting

### Build Issues
```bash
# Clear cache
eas build:cache --platform ios
eas build:cache --platform android

# View detailed logs
eas build --platform ios --log-file build.log
```

### Submission Issues
- **Rejected for privacy**: Add privacy policy
- **Rejected for content**: Update app description
- **Build warnings**: Check Xcode build logs
- **Pod install fails**: Run `pod repo update`

## 🔄 Update Strategy

### Push Updates
```bash
# OTA (Over-the-Air) update with Expo Updates
eas update --branch production

# Users get update automatically (if enabled)
```

### Version Release
```bash
# Increment version
npm version patch  # 1.0.0 -> 1.0.1
npm version minor  # 1.0.1 -> 1.1.0
npm version major  # 1.1.0 -> 2.0.0

# Then build and submit
eas build --platform all --auto-submit
```

## 📞 Support Resources

- **Expo EAS Docs**: https://docs.expo.dev/eas
- **App Store Connect**: https://appstoreconnect.apple.com
- **Google Play Console**: https://play.google.com/console
- **Build Troubleshooting**: https://docs.expo.dev/build/troubleshooting

---

**Last Updated**: 2024
**Status**: Production Ready
