/// User model representing a citizen or government official
class UserModel {
  final String id;
  final String email;
  final String displayName;
  final String? phoneNumber;
  final String? photoUrl;
  final String
  role; // 'citizen', 'official', 'admin', 'ngo', 'mp', 'regional_minister', 'cabinet_minister', 'local_assembly'
  final String? district;
  final String? region;
  final String? constituency; // For MPs - their constituency
  final String? party; // For MPs - their political party
  final String? ministry; // For Cabinet Ministers - their ministry
  final List<String>? issueCategories; // Categories this official can see
  final DateTime createdAt;
  final DateTime? lastLoginAt;
  final bool isVerified;
  final bool notificationsEnabled;
  final Map<String, dynamic>? preferences;

  UserModel({
    required this.id,
    required this.email,
    required this.displayName,
    this.phoneNumber,
    this.photoUrl,
    this.role = 'citizen',
    this.district,
    this.region,
    this.constituency,
    this.party,
    this.ministry,
    this.issueCategories,
    required this.createdAt,
    this.lastLoginAt,
    this.isVerified = false,
    this.notificationsEnabled = true,
    this.preferences,
  });

  /// Create from JSON (local/API mode)
  factory UserModel.fromJson(Map<String, dynamic> json) {
    return UserModel(
      id: json['id'] ?? '',
      email: json['email'] ?? '',
      displayName: json['displayName'] ?? '',
      phoneNumber: json['phoneNumber'],
      photoUrl: json['photoUrl'],
      role: json['role'] ?? 'citizen',
      district: json['district'],
      region: json['region'],
      constituency: json['constituency'],
      party: json['party'],
      ministry: json['ministry'],
      issueCategories: json['issueCategories'] != null
          ? List<String>.from(json['issueCategories'])
          : null,
      createdAt: json['createdAt'] != null
          ? DateTime.parse(json['createdAt'] as String)
          : DateTime.now(),
      lastLoginAt: json['lastLoginAt'] != null
          ? DateTime.parse(json['lastLoginAt'] as String)
          : null,
      isVerified: json['isVerified'] ?? false,
      notificationsEnabled: json['notificationsEnabled'] ?? true,
      preferences: json['preferences'],
    );
  }

  /// Convert to JSON for API
  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'email': email,
      'displayName': displayName,
      'phoneNumber': phoneNumber,
      'photoUrl': photoUrl,
      'role': role,
      'district': district,
      'region': region,
      'constituency': constituency,
      'party': party,
      'ministry': ministry,
      'issueCategories': issueCategories,
      'createdAt': createdAt.toIso8601String(),
      'lastLoginAt': lastLoginAt?.toIso8601String(),
      'isVerified': isVerified,
      'notificationsEnabled': notificationsEnabled,
      'preferences': preferences,
    };
  }

  /// Create a copy with updated fields
  UserModel copyWith({
    String? id,
    String? email,
    String? displayName,
    String? phoneNumber,
    String? photoUrl,
    String? role,
    String? district,
    String? region,
    String? constituency,
    String? party,
    String? ministry,
    List<String>? issueCategories,
    DateTime? createdAt,
    DateTime? lastLoginAt,
    bool? isVerified,
    bool? notificationsEnabled,
    Map<String, dynamic>? preferences,
  }) {
    return UserModel(
      id: id ?? this.id,
      email: email ?? this.email,
      displayName: displayName ?? this.displayName,
      phoneNumber: phoneNumber ?? this.phoneNumber,
      photoUrl: photoUrl ?? this.photoUrl,
      role: role ?? this.role,
      district: district ?? this.district,
      region: region ?? this.region,
      constituency: constituency ?? this.constituency,
      party: party ?? this.party,
      ministry: ministry ?? this.ministry,
      issueCategories: issueCategories ?? this.issueCategories,
      createdAt: createdAt ?? this.createdAt,
      lastLoginAt: lastLoginAt ?? this.lastLoginAt,
      isVerified: isVerified ?? this.isVerified,
      notificationsEnabled: notificationsEnabled ?? this.notificationsEnabled,
      preferences: preferences ?? this.preferences,
    );
  }

  /// Check if user is a government official
  bool get isOfficial =>
      role == 'official' ||
      role == 'admin' ||
      role == 'mp' ||
      role == 'regional_minister' ||
      role == 'cabinet_minister' ||
      role == 'local_assembly';

  /// Check if user is an admin
  bool get isAdmin => role == 'admin';

  /// Check if user is a Member of Parliament
  bool get isMP => role == 'mp';

  /// Check if user is a Regional Minister
  bool get isRegionalMinister => role == 'regional_minister';

  /// Check if user is a Cabinet Minister
  bool get isCabinetMinister => role == 'cabinet_minister';

  /// Check if user is a Local Assembly Official (MCE/DCE/Assembly Member)
  bool get isLocalAssembly => role == 'local_assembly';

  /// Check if user can view issues of a specific category
  bool canViewCategory(String category) {
    if (role == 'admin') return true;
    if (issueCategories == null || issueCategories!.isEmpty) return false;
    return issueCategories!.contains(category);
  }

  /// Get initials for avatar
  String get initials {
    final names = displayName.split(' ');
    if (names.length >= 2) {
      return '${names[0][0]}${names[1][0]}'.toUpperCase();
    }
    return displayName.isNotEmpty ? displayName[0].toUpperCase() : 'U';
  }
}
