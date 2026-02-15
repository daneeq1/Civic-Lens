# CivicLens - Civic Engagement & Local Governance App

![Flutter](https://img.shields.io/badge/Flutter-3.10+-blue.svg)
![Firebase](https://img.shields.io/badge/Firebase-Enabled-orange.svg)
![Platform](https://img.shields.io/badge/Platform-iOS%20%7C%20Android-green.svg)

## Overview

CivicLens is a mobile-first civic engagement application that bridges the gap between citizens and local government in Ghana and beyond. It enables citizens to report local issues, track their resolution, and engage with their community for better governance.

## Features

### MVP Features (Phase 1)
- **Issue Reporting**: Report civic issues with categories (roads, sanitation, utilities, safety), geotagged photos, and automatic location capture
- **Issue Tracking**: Real-time status updates (Submitted → Acknowledged → In Progress → Resolved)
- **Transparency Dashboard**: View all community issues on a map with filters
- **Community Engagement**: Upvote urgent issues and participate in comment threads

### Upcoming Features (Phase 2 & 3)
- WhatsApp/USSD Integration
- AI-powered insights for predictive maintenance
- Budget transparency module
- Donor/NGO dashboard

## Tech Stack

- **Frontend**: Flutter (Dart)
- **Backend**: Firebase (Firestore, Auth, Storage, Cloud Functions)
- **State Management**: Provider
- **Maps**: Google Maps
- **Architecture**: Clean Architecture with Repository Pattern

## Getting Started

### Prerequisites

- Flutter SDK (3.10.0 or later)
- Dart SDK (3.0.0 or later)
- Firebase CLI
- Android Studio / VS Code
- Xcode (for iOS development)

### Installation

1. **Clone the repository**
   \`\`\`bash
   cd civiclens
   \`\`\`

2. **Install dependencies**
   \`\`\`bash
   flutter pub get
   \`\`\`

3. **Configure Firebase**
   - Create a new Firebase project at Firebase Console
   - Enable Authentication (Email/Password)
   - Create Firestore database
   - Enable Cloud Storage
   
   **For Android:**
   - Download google-services.json
   - Place in android/app/ directory
   
   **For iOS:**
   - Download GoogleService-Info.plist
   - Place in ios/Runner/ directory

4. **Run the app**
   \`\`\`bash
   flutter run
   \`\`\`

## License

This project is proprietary software owned by VeritasDan IT Consult.

## Contact

**VeritasDan IT Consult**

---

*CivicLens - Your Voice in Local Governance*
