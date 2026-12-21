/// Application-wide constants
class AppConstants {
  AppConstants._();

  // App Info
  static const String appName = 'CivicLens';
  static const String appVersion = '1.0.0';
  static const String appTagline = 'Your Voice in Local Governance';

  // Issue Categories
  static const List<String> issueCategories = [
    'Roads',
    'Sanitation',
    'Utilities',
    'Safety',
    'Other',
  ];

  // Issue Statuses
  static const List<String> issueStatuses = [
    'Submitted',
    'Acknowledged',
    'In Progress',
    'Resolved',
  ];

  // Status Flow
  static const Map<String, int> statusOrder = {
    'submitted': 0,
    'acknowledged': 1,
    'in_progress': 2,
    'resolved': 3,
  };

  // API Collections
  static const String usersCollection = 'users';
  static const String issuesCollection = 'issues';
  static const String commentsCollection = 'comments';
  static const String votesCollection = 'votes';
  static const String notificationsCollection = 'notifications';

  // Storage Paths
  static const String issueImagesPath = 'issue_images';
  static const String userAvatarsPath = 'user_avatars';

  // Pagination
  static const int defaultPageSize = 20;
  static const int mapClusterSize = 50;

  // Location - Ghana
  static const double defaultLatitude = 7.9465; // Ghana center
  static const double defaultLongitude = -1.0232; // Ghana center
  static const double defaultZoom = 7.0; // Shows most of Ghana
  static const double maxZoom = 18.0;
  static const double minZoom = 5.0;

  // Ghana Map Bounds
  static const double ghanaNorthLat = 11.1667; // Northern border
  static const double ghanaSouthLat =
      4.7389; // Southern border (Gulf of Guinea)
  static const double ghanaWestLng = -3.2556; // Western border
  static const double ghanaEastLng = 1.1994; // Eastern border (Togo)

  // Major cities default coordinates
  static const Map<String, List<double>> ghanaCities = {
    'Accra': [5.6037, -0.1870],
    'Kumasi': [6.6885, -1.6244],
    'Tamale': [9.4034, -0.8393],
    'Takoradi': [4.8845, -1.7554],
    'Cape Coast': [5.1315, -1.2795],
    'Sunyani': [7.3349, -2.3123],
    'Ho': [6.6009, 0.4703],
    'Koforidua': [6.0940, -0.2622],
    'Wa': [10.0601, -2.5099],
    'Bolgatanga': [10.7855, -0.8514],
  };

  // Validation
  static const int minTitleLength = 10;
  static const int maxTitleLength = 100;
  static const int minDescriptionLength = 20;
  static const int maxDescriptionLength = 1000;
  static const int maxImagesPerIssue = 5;
  static const int maxImageSizeMB = 5;

  // Timeouts
  static const Duration apiTimeout = Duration(seconds: 30);
  static const Duration locationTimeout = Duration(seconds: 15);
  static const Duration cacheExpiry = Duration(hours: 1);

  // Animation Durations
  static const Duration shortAnimation = Duration(milliseconds: 200);
  static const Duration mediumAnimation = Duration(milliseconds: 350);
  static const Duration longAnimation = Duration(milliseconds: 500);

  // SharedPreferences Keys
  static const String keyOnboardingComplete = 'onboarding_complete';
  static const String keyThemeMode = 'theme_mode';
  static const String keyNotificationsEnabled = 'notifications_enabled';
  static const String keyLastKnownLocation = 'last_known_location';
  static const String keyUserRole = 'user_role';

  // Ghana Regional Ministers (as of 2025)
  // Updated based on current NDC government appointments under President John Dramani Mahama
  static const Map<String, Map<String, String>> regionalMinisters = {
    'Greater Accra': {
      'name': 'Hon. Linda Obenewaa Akweley Ocloo',
      'party': 'NDC',
      'title': 'Greater Accra Regional Minister',
    },
    'Ashanti': {
      'name': 'Hon. Frank Amoakohene',
      'party': 'NDC',
      'title': 'Ashanti Regional Minister',
    },
    'Western': {
      'name': 'Hon. Joseph Nelson',
      'party': 'NDC',
      'title': 'Western Regional Minister',
    },
    'Eastern': {
      'name': 'Hon. Rita Akosua Adjei Awatey',
      'party': 'NDC',
      'title': 'Eastern Regional Minister',
    },
    'Central': {
      'name': 'Hon. Ekow Panyin Okyere Eduamoah',
      'party': 'NDC',
      'title': 'Central Regional Minister',
    },
    'Northern': {
      'name': 'Hon. Ali Adolf John',
      'party': 'NDC',
      'title': 'Northern Regional Minister',
    },
    'Volta': {
      'name': 'Hon. James Gunu',
      'party': 'NDC',
      'title': 'Volta Regional Minister',
    },
    'Upper East': {
      'name': 'Hon. Akamugri Donatus Atanga',
      'party': 'NDC',
      'title': 'Upper East Regional Minister',
    },
    'Upper West': {
      'name': 'Hon. Charles Lwanga Puozuing',
      'party': 'NDC',
      'title': 'Upper West Regional Minister',
    },
    'Bono': {
      'name': 'Hon. Joseph Addae Akwaboah',
      'party': 'NDC',
      'title': 'Bono Regional Minister',
    },
    'Bono East': {
      'name': 'Hon. Francis Owusu Antwi',
      'party': 'NDC',
      'title': 'Bono East Regional Minister',
    },
    'Ahafo': {
      'name': 'Hon. Charity Gardner',
      'party': 'NDC',
      'title': 'Ahafo Regional Minister',
    },
    'North East': {
      'name': 'Hon. Ibrahim Tia',
      'party': 'NDC',
      'title': 'North East Regional Minister',
    },
    'Savannah': {
      'name': 'Hon. Salisu Be-Awuribe',
      'party': 'NDC',
      'title': 'Savannah Regional Minister',
    },
    'Oti': {
      'name': 'Hon. John Kwadwo Gyapong',
      'party': 'NDC',
      'title': 'Oti Regional Minister',
    },
    'Western North': {
      'name': 'Hon. Wilbert Petty Brentum',
      'party': 'NDC',
      'title': 'Western North Regional Minister',
    },
  };

  /// Get regional minister by region name
  static Map<String, String>? getRegionalMinister(String? region) {
    if (region == null) return null;
    return regionalMinisters[region];
  }

  // Ghana Cabinet Ministers (Sector Ministers) as of 2025
  // Updated based on current NDC government appointments under President John Dramani Mahama
  static const Map<String, Map<String, dynamic>> cabinetMinisters = {
    'Ministry of Roads and Highways': {
      'name': 'Hon. Kwame Governs Agbodza (MP)',
      'title': 'Minister for Roads and Highways',
      'categories': ['Roads'],
      'description': 'Responsible for road infrastructure and maintenance',
    },
    'Ministry of Works, Housing and Water Resources': {
      'name': 'Hon. Kenneth Gilbert Adjei',
      'title': 'Minister for Works, Housing and Water Resources',
      'categories': ['Sanitation', 'Utilities', 'Roads'],
      'description':
          'Responsible for public works, housing and water resources',
    },
    'Ministry of Health': {
      'name': 'Hon. Kwabena Mintah Akandoh (MP)',
      'party': 'NDC',
      'title': 'Minister for Health',
      'categories': ['Health', 'Other'],
      'description': 'Responsible for healthcare and hospitals',
    },
    'Ministry of Education': {
      'name': 'Hon. Haruna Iddrisu (MP)',
      'title': 'Minister for Education',
      'categories': ['Education', 'Other'],
      'description': 'Responsible for education and schools',
    },
    'Ministry of Energy': {
      'name': 'Hon. John Abdulai Jinapor (MP)',
      'title': 'Minister for Energy',
      'categories': ['Utilities'],
      'description': 'Responsible for electricity and energy',
    },
    'Ministry of the Interior': {
      'name': 'Hon. Mohammed Mubarak Muntaka (MP)',
      'title': 'Minister for the Interior',
      'categories': ['Safety'],
      'description': 'Responsible for internal security and safety',
    },
    'Ministry of Local Government, Chieftaincy and Religious Affairs': {
      'name': 'Hon. Ahmed Ibrahim (MP)',
      'title':
          'Minister for Local Government, Chieftaincy and Religious Affairs',
      'categories': ['Roads', 'Sanitation', 'Utilities', 'Safety', 'Other'],
      'description': 'Responsible for local governance and development',
    },
    'Ministry of Transport': {
      'name': 'Hon. Joseph Bukari Nikpe (MP)',
      'title': 'Minister for Transport',
      'categories': ['Roads', 'Safety'],
      'description': 'Responsible for transportation infrastructure',
    },
    'Ministry of Environment, Science and Technology': {
      'name': 'Hon. Ibrahim Murtala Muhammed (MP)',
      'title': 'Minister for Environment, Science and Technology',
      'categories': ['Sanitation', 'Other'],
      'description': 'Responsible for environmental protection',
    },
    'Ministry of Communications, Digitalisation and Innovations': {
      'name': 'Hon. Samuel Nartey George (MP)',
      'title': 'Minister for Communications, Digitalisation and Innovations',
      'categories': ['Utilities', 'Other'],
      'description': 'Responsible for communications and digital services',
    },
    'Ministry of Gender, Children and Social Protection': {
      'name': 'Hon. Agnes Naa Momo Lartey (MP)',
      'title': 'Minister for Gender, Children and Social Protection',
      'categories': ['Safety', 'Other'],
      'description': 'Responsible for social welfare and protection',
    },
    'Ministry of Sports and Recreation': {
      'name': 'Hon. Kofi Iddie Adams (MP)',
      'title': 'Minister for Sports and Recreation',
      'categories': ['Other'],
      'description': 'Responsible for sports and recreation',
    },
    'Ministry of Youth Development and Empowerment': {
      'name': 'Hon. George Opare Addo',
      'title': 'Minister for Youth Development and Empowerment',
      'categories': ['Other'],
      'description': 'Responsible for youth development and empowerment',
    },
    'Ministry of Food and Agriculture': {
      'name': 'Hon. Eric Opoku (MP)',
      'title': 'Minister for Food and Agriculture',
      'categories': ['Other'],
      'description': 'Responsible for agriculture and food security',
    },
    'Ministry of Fisheries and Aquaculture': {
      'name': 'Hon. Emelia Arthur (MP)',
      'title': 'Minister for Fisheries and Aquaculture',
      'categories': ['Other'],
      'description': 'Responsible for fisheries and aquaculture',
    },
    'Ministry of Lands and Natural Resources': {
      'name': 'Hon. Emmanuel Armah Kofi Buah (MP)',
      'title': 'Minister for Lands and Natural Resources',
      'categories': ['Other'],
      'description': 'Responsible for land and natural resources',
    },
    'Ministry of Trade and Industry': {
      'name': 'Hon. Elizabeth Ofosu-Adjare (MP)',
      'title': 'Minister for Trade and Industry',
      'categories': ['Other'],
      'description': 'Responsible for trade and industrial development',
    },
    'Ministry of Labour, Jobs and Employment': {
      'name': 'Hon. Abdul-Rashid Pelpuo (MP)',
      'title': 'Minister for Labour, Jobs and Employment',
      'categories': ['Other'],
      'description': 'Responsible for employment and labour',
    },
    'Ministry of Tourism, Culture and Creative Arts': {
      'name': 'Hon. Dzifa Gomashie (MP)',
      'title': 'Minister for Tourism, Culture and Creative Arts',
      'categories': ['Other'],
      'description': 'Responsible for tourism and cultural affairs',
    },
    'Ministry of Finance and Economic Planning': {
      'name': 'Hon. Cassiel Ato Forson (MP)',
      'title': 'Minister for Finance and Economic Planning',
      'categories': ['Other'],
      'description': 'Responsible for national finances and economic planning',
    },
    'Ministry of Foreign Affairs': {
      'name': 'Hon. Samuel Okudzeto Ablakwa (MP)',
      'title': 'Minister for Foreign Affairs',
      'categories': ['Other'],
      'description': 'Responsible for foreign relations',
    },
    'Ministry of Defence': {
      'name': 'Hon. Edward Omane Boamah',
      'title': 'Minister for Defence',
      'categories': ['Safety'],
      'description': 'Responsible for national defence',
    },
    'Attorney General and Ministry of Justice': {
      'name': 'Hon. Dominic Akuritinga Ayine (MP)',
      'title': 'Attorney General and Minister for Justice',
      'categories': ['Safety', 'Other'],
      'description': 'Responsible for legal affairs and justice',
    },
  };

  /// Get cabinet minister by ministry name
  static Map<String, dynamic>? getCabinetMinister(String? ministry) {
    if (ministry == null) return null;
    return cabinetMinisters[ministry];
  }

  /// Get list of ministry names
  static List<String> get ministryNames => cabinetMinisters.keys.toList();

  /// Get categories for a ministry
  static List<String> getCategoriesForMinistry(String? ministry) {
    if (ministry == null) return [];
    final minister = cabinetMinisters[ministry];
    if (minister == null) return [];
    return List<String>.from(minister['categories'] ?? []);
  }

  /// Get cabinet ministers responsible for a specific category
  static List<Map<String, dynamic>> getCabinetMinistersForCategory(
    String? category,
  ) {
    if (category == null) return [];
    final List<Map<String, dynamic>> ministers = [];

    for (final entry in cabinetMinisters.entries) {
      final categories = List<String>.from(entry.value['categories'] ?? []);
      if (categories.any((c) => c.toLowerCase() == category.toLowerCase())) {
        ministers.add({'ministry': entry.key, ...entry.value});
      }
    }
    return ministers;
  }

  /// Get the primary cabinet minister for a category
  static Map<String, dynamic>? getPrimaryCabinetMinisterForCategory(
    String? category,
  ) {
    final ministers = getCabinetMinistersForCategory(category);
    if (ministers.isEmpty) return null;
    // Return the first/primary minister for this category
    return ministers.first;
  }

  /// Build the local government office label for DCE/MCE routing.
  static String? getLocalGovernmentOffice({
    String? district,
    String? constituency,
    String? region,
  }) {
    if (district != null && district.trim().isNotEmpty) {
      return 'Office of the MCE/DCE, ${district.trim()} MMDA';
    }
    if (constituency != null && constituency.trim().isNotEmpty) {
      return 'Office of the MCE/DCE, ${constituency.trim()} MMDA';
    }
    if (region != null && region.trim().isNotEmpty) {
      return 'Office of the MCE/DCE, ${region.trim()}';
    }
    return null;
  }
}

/// Issue category enumeration with metadata
enum IssueCategory {
  roads('Roads', 'road_icon', 'Infrastructure and road maintenance issues'),
  sanitation(
    'Sanitation',
    'sanitation_icon',
    'Waste management and cleanliness issues',
  ),
  utilities(
    'Utilities',
    'utilities_icon',
    'Water, electricity, and public utility issues',
  ),
  safety('Safety', 'safety_icon', 'Public safety and security concerns'),
  other('Other', 'other_icon', 'Other civic issues');

  final String label;
  final String icon;
  final String description;

  const IssueCategory(this.label, this.icon, this.description);
}

/// Issue status enumeration with metadata
enum IssueStatus {
  submitted('Submitted', 'Your report has been received'),
  acknowledged('Acknowledged', 'Officials are aware of this issue'),
  inProgress('In Progress', 'Work is being done to resolve this'),
  resolved('Resolved', 'This issue has been addressed');

  final String label;
  final String description;

  const IssueStatus(this.label, this.description);
}

/// User roles
enum UserRole {
  citizen('Citizen'),
  official('Government Official'),
  admin('Administrator'),
  ngo('NGO/Donor');

  final String label;

  const UserRole(this.label);
}
