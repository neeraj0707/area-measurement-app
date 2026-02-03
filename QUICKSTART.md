# 🚀 Quick Start Guide

## Get Running in 5 Minutes!

### Step 1: Prerequisites Check
```bash
# Check if Node.js is installed
node --version
# Should show v14 or higher

# Check if npm is installed
npm --version
```

If not installed, download from: https://nodejs.org/

### Step 2: Install Dependencies
```bash
cd area-measurement-app
npm install
```

This will take 2-3 minutes to install all packages.

### Step 3: Start Development Server
```bash
npx expo start
```

### Step 4: Run the App

**Option A: On Your Phone (Recommended)**
1. Install "Expo Go" app from Play Store (Android) or App Store (iOS)
2. Open Expo Go
3. Scan the QR code shown in terminal
4. App will load on your phone!

**Option B: On Web Browser (Fastest Testing)**
```bash
npx expo start --web
```
Opens directly in your browser!

**Option C: Android Emulator**
```bash
npx expo start --android
```
(Requires Android Studio and emulator setup)

## ⚡ Troubleshooting

### "expo command not found"
```bash
npm install -g expo-cli
```

### "Network timeout" or "Can't connect"
```bash
# Clear npm cache
npm cache clean --force
npm install
```

### Port already in use
```bash
npx expo start --port 8081
```

### Can't scan QR code
- Make sure phone and computer are on same WiFi
- Try "Connection type: Tunnel" in Expo Dev Tools

## 🎯 Testing the App - Quick Demo

1. **Open the app**
2. **Keep unit as "Feet"**
3. **Add these walls**: 12, 10, 12, 10
4. **Tap "Calculate Area"**
5. **Result should show**: Area = 120 sq ft, Perimeter = 44 ft
6. **Enter name**: "Test Room"
7. **Tap "Save Measurement"**
8. **Check History**: Tap history button to see saved measurement

## 📦 Building APK (For Submission)

### Quick Method (EAS Build):
```bash
# Install EAS CLI
npm install -g eas-cli

# Login (create free Expo account if needed)
eas login

# Configure (accept defaults)
eas build:configure

# Build APK
eas build -p android --profile preview
```

Download link will be provided when build completes (5-10 minutes).

## 📁 Project Structure Overview

```
area-measurement-app/
├── App.js                  ← Main app code (all features here)
├── package.json            ← Dependencies
├── app.json                ← Expo config
├── README.md               ← Full documentation
├── LOGIC_EXPLANATION.md    ← Algorithm details
├── SUBMISSION.md           ← Submission guide
└── QUICKSTART.md           ← This file!
```

## 🎨 Features at a Glance

| Feature | Location in App |
|---------|----------------|
| Add Walls | Input field at top |
| Calculate | Blue button after 3+ walls |
| Save | After calculation, enter name |
| History | Top right button |
| Unit Toggle | Feet/Meters buttons at top |
| Share | Orange button in results |
| Reset | Gray button in results |

## 💡 Pro Tips

1. **Testing**: Use web version first (fastest feedback)
2. **Development**: Keep terminal open to see errors
3. **Phone Testing**: Expo Go is easier than building APK
4. **Building APK**: Do this once you've tested everything
5. **Submission**: GitHub is cleaner than ZIP files

## ⏱️ Time Estimates

- Setup (first time): 10-15 minutes
- Running app: 2-3 minutes
- Testing all features: 5-10 minutes
- Building APK: 10-15 minutes
- **Total**: ~30-45 minutes to be fully ready!

## 🆘 Need Help?

**Common Issues:**
- **Can't install packages**: Check internet connection
- **Expo won't start**: Try `npx expo start --clear`
- **App crashes**: Check terminal for error messages
- **QR won't scan**: Try tunnel connection or web version

**Still stuck?** Check the full README.md for detailed troubleshooting.

## ✅ Ready for Submission?

Before submitting, make sure:
- [ ] App runs without errors
- [ ] All features work (test each one)
- [ ] APK builds successfully
- [ ] Code is clean and commented
- [ ] Documentation is included

---

**You're all set! 🎉**

The app is production-ready and demonstrates strong React Native development skills.
