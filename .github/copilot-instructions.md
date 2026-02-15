# CivicLens - Civic Engagement & Local Governance App

## Project Overview
CivicLens is a Flutter-based mobile application for iOS and Android that bridges the gap between citizens and local government in Ghana and beyond.

## Tech Stack
- **Frontend**: Flutter (Dart)
- **Backend**: Firebase (Firestore, Auth, Storage, Cloud Functions)
- **State Management**: Provider
- **Maps**: Google Maps / OpenStreetMap
- **Architecture**: Clean Architecture with Repository Pattern

## Project Structure
```
lib/
├── main.dart
├── app.dart
├── config/
│   ├── theme/
│   ├── routes/
│   └── constants/
├── core/
│   ├── services/
│   ├── utils/
│   └── widgets/
├── features/
│   ├── auth/
│   ├── issues/
│   ├── dashboard/
│   └── community/
└── models/
```

## Key Features (MVP)
1. **Issue Reporting**: Categories, geotagged photos, auto-location, text input
2. **Issue Tracking**: Status updates, push notifications
3. **Transparency Dashboard**: Map view, filters by category/location/status
4. **Community Engagement**: Upvote issues, comment threads

## Development Guidelines
- Follow Flutter best practices and Material Design guidelines
- Use const constructors where possible
- Implement proper error handling
- Write clean, documented code
- Use meaningful variable and function names

## Running the App
```bash
flutter pub get
flutter run
```

## Firebase Setup Required
- Create Firebase project
- Add google-services.json (Android)
- Add GoogleService-Info.plist (iOS)
- Enable Authentication, Firestore, Storage
