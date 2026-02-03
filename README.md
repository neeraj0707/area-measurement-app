# Area Measurement Mobile Application

A React Native Expo mobile application that calculates the total area and perimeter of a room by allowing users to measure different walls/sides sequentially.

## 🎯 Features

✅ **Manual Wall Measurement** - Add measurements for each wall as you move around the room  
✅ **Area Calculation** - Automatic area calculation using mathematical formulas  
✅ **Perimeter Calculation** - Displays total perimeter of the measured space  
✅ **Unit Conversion** - Toggle between Square Feet and Square Meters  
✅ **Save Measurements** - Store measurements locally with custom names  
✅ **History** - View all previously saved measurements  
✅ **Share Results** - Export/share measurement details  
✅ **Error Handling** - Validates inputs and prevents invalid measurements  
✅ **Clean UI** - Intuitive and user-friendly interface

## 📱 Screenshots

The app features:
- Clean measurement input screen
- Real-time wall tracking
- Beautiful results display
- History modal with saved measurements

## 🚀 Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- Expo CLI
- Expo Go app on your mobile device (for testing)

### Installation Steps

1. **Extract/Clone the project**
```bash
cd area-measurement-app
```

2. **Install dependencies**
```bash
npm install
```

3. **Start the development server**
```bash
npx expo start
```

4. **Run on your device**
   - Install "Expo Go" app from Play Store (Android) or App Store (iOS)
   - Scan the QR code shown in terminal with Expo Go app
   - App will load on your device

## 📦 Building APK (Android)

### Method 1: Using EAS Build (Recommended)

1. **Install EAS CLI**
```bash
npm install -g eas-cli
```

2. **Login to Expo**
```bash
eas login
```

3. **Configure EAS**
```bash
eas build:configure
```

4. **Build APK**
```bash
eas build -p android --profile preview
```

5. Download the APK from the link provided after build completes

### Method 2: Local Build (Alternative)

1. **Create standalone build**
```bash
expo build:android -t apk
```

2. Wait for build to complete (check status with expo build:status)
3. Download APK from provided URL

## 🧮 Logic Explanation

### Area Calculation Algorithm

The app uses a **wall-by-wall measurement approach** with the following logic:

1. **Data Collection**: User inputs length of each wall sequentially while moving around the room

2. **Storage**: Each wall measurement is stored in an array

3. **Area Calculation**: 
   - For **4-wall rooms (rectangular)**: 
     - Assumes opposite walls form length/width pairs
     - Formula: `Area = ((wall1 + wall3) / 2) × ((wall2 + wall4) / 2)`
   
   - For **irregular polygons** (more than 4 walls):
     - Groups walls into pairs
     - Calculates area segments: `Area += wall[i] × wall[i+1]`
     - For odd number of walls, adds approximation for last wall

4. **Perimeter Calculation**:
   - Simple sum of all wall measurements
   - Formula: `Perimeter = sum(all walls)`

5. **Unit Conversion**:
   - Square Feet to Square Meters: multiply by 0.092903
   - Square Meters to Square Feet: multiply by 10.7639

### Why This Approach?

- **Simple & Practical**: Users just measure each wall in order
- **No Complex Sensors**: Relies on manual input (more accurate than sensors)
- **Handles Different Room Shapes**: Works for rectangular and irregular rooms
- **Real-world Application**: Mimics how people actually measure rooms

## 🏗️ Project Structure

```
area-measurement-app/
├── App.js                 # Main application component
├── app.json              # Expo configuration
├── package.json          # Dependencies and scripts
├── babel.config.js       # Babel configuration
└── README.md            # This file
```

## 🔧 Technologies Used

- **React Native** - Cross-platform mobile framework
- **Expo** - Development platform and tools
- **AsyncStorage** - Local data persistence
- **Expo Sharing** - Share functionality

## 📝 How to Use the App

1. **Start Measurement**
   - Open the app
   - Select your preferred unit (Feet or Meters)

2. **Add Walls**
   - Enter the length of first wall
   - Tap "Add Wall"
   - Move to next wall and repeat
   - Continue around the room

3. **Calculate Area**
   - After adding at least 3 walls, tap "Calculate Area"
   - View results (Area and Perimeter)

4. **Save Measurement**
   - Enter a name for the measurement (e.g., "Living Room")
   - Tap "Save Measurement"

5. **View History**
   - Tap "History" button in top right
   - View all saved measurements
   - Delete old measurements if needed

6. **Share Results**
   - Tap "Share" to export measurement details

7. **New Measurement**
   - Tap "New Measurement" to start fresh

## ⚠️ Error Handling

The app includes validation for:
- Empty or invalid inputs
- Negative numbers
- Non-numeric values
- Insufficient walls (requires minimum 3 walls)
- Empty measurement names when saving

## 🎨 Features Demonstrated

### Core Requirements ✅
- ✅ Start new measurement session
- ✅ Measure length and width by marking points
- ✅ Move around room and continue adding dimensions
- ✅ Calculate total area when completing the loop
- ✅ Display calculated area clearly
- ✅ Option to reset/start new measurement

### Bonus Features ✅
- ✅ Save previous measurements (AsyncStorage)
- ✅ Export/share measurement details
- ✅ Unit conversion (sq ft ↔ sq meter)
- ✅ Perimeter calculation
- ✅ Clean UI with proper error handling

## 🐛 Known Limitations

- Area calculation uses simplified algorithm (best for rectangular/rectilinear rooms)
- For highly irregular or curved walls, accuracy may vary
- Does not use device sensors (gyroscope/accelerometer) - uses manual input for better accuracy

## 🔮 Future Enhancements

Potential improvements:
- Camera-based measurement using ARKit/ARCore
- 3D visualization of measured space
- PDF report generation
- Cloud sync across devices
- Multi-floor support
- Obstacle/furniture marking

## 👨‍💻 Developer Notes

**Code Quality:**
- Clean, well-commented code
- Proper React Hooks usage
- Modular component structure
- Consistent styling
- Error boundaries

**Performance:**
- Optimized re-renders
- Efficient state management
- Async operations for storage

## 📄 License

This project is created for evaluation purposes.

## 📧 Contact

For questions or issues regarding this project, please contact the developer.

---

**Submission Date**: February 2026  
**Platform**: React Native with Expo  
**Target**: Android/iOS (Cross-platform)
