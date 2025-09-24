# StreetRunner 🏃‍♂️

A React Native mobile app that gamifies running by allowing users to "own" streets through their running activities. Connect with fitness apps like Strava, Apple Health, and Garmin to automatically track runs and compete with friends in groups.

## Features

### 🏃‍♂️ Street Ownership System
- Run down streets to claim ownership
- Streets are color-coded by owner
- Points system based on distance and ownership duration
- Visual map interface showing street ownership

### 🔥 Boosted Roads
- Daily and weekly boosted roads with 5x-10x point multipliers
- Random selection of streets for extra points
- Time-limited boosts to encourage exploration

### 👥 Group Competition
- Create and join running groups
- Leaderboards within groups
- View other members' street ownership
- Social features for friendly competition

### 📊 Fitness Integration
- Connect with Strava API
- Apple Health integration (iOS)
- Garmin Connect integration
- Automatic run tracking and street claiming

### 🗺️ Interactive Maps
- Real-time GPS tracking
- Street ownership visualization
- Color-coded street segments
- Start/stop run functionality

## Tech Stack

- **React Native 0.81.4** - Cross-platform mobile development
- **TypeScript** - Type-safe development
- **React Navigation** - Navigation and routing
- **React Native Maps** - Map visualization
- **React Native Geolocation** - GPS tracking
- **AsyncStorage** - Local data persistence
- **React Native Vector Icons** - Icon library
- **Linear Gradient** - UI enhancements

## Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- React Native CLI
- Android Studio (for Android development)
- Xcode (for iOS development, macOS only)

### Installation Steps

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd StreetRunner
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **iOS Setup** (macOS only)
   ```bash
   cd ios
   pod install
   cd ..
   ```

4. **Android Setup**
   - Ensure Android Studio is installed
   - Set up Android SDK and emulator
   - Configure environment variables

### Running the App

**Android:**
```bash
npx react-native run-android
```

**iOS:**
```bash
npx react-native run-ios
```

## Project Structure

```
StreetRunner/
├── src/
│   ├── context/           # React Context for state management
│   ├── navigation/         # Navigation configuration
│   ├── screens/           # App screens
│   ├── services/          # API and business logic services
│   └── types/             # TypeScript type definitions
├── android/               # Android-specific code
├── ios/                   # iOS-specific code
└── App.tsx               # Main app component
```

## Key Components

### Screens
- **LoginScreen** - Authentication and onboarding
- **HomeScreen** - Dashboard with stats and quick actions
- **MapScreen** - Interactive map with street ownership
- **GroupsScreen** - Group management and leaderboards
- **ProfileScreen** - User profile and settings

### Services
- **StreetService** - Street ownership logic and point calculations
- **FitnessService** - Integration with fitness APIs (Strava, Garmin, Apple Health)

### Context
- **AppContext** - Global state management for user data and app state

## API Integrations

### Strava API
- OAuth 2.0 authentication
- Activity data retrieval
- Polyline route data

### Apple Health (iOS)
- HealthKit integration
- Running activity data
- Permission handling

### Garmin Connect
- OAuth authentication
- Activity synchronization
- GPS route data

## Development Features

### Mock Data
The app includes comprehensive mock data for development and testing:
- Sample users and groups
- Mock street ownership data
- Simulated running sessions
- Boosted roads data

### State Management
- React Context for global state
- AsyncStorage for data persistence
- Type-safe state updates

## Future Enhancements

- [ ] Real-time multiplayer features
- [ ] Push notifications for street challenges
- [ ] Advanced analytics and insights
- [ ] Social sharing features
- [ ] Achievement system
- [ ] Route planning and suggestions
- [ ] Weather integration
- [ ] Offline mode support

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions, please open an issue in the repository or contact the development team.

---

**StreetRunner** - Own the streets, one run at a time! 🏃‍♂️🏆