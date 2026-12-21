import 'agency_progress_model.dart';

/// Model representing a civic issue report
class IssueModel {
  final String id;
  final String title;
  final String description;
  final String
  category; // 'roads', 'sanitation', 'utilities', 'safety', 'other'
  final String status; // 'submitted', 'acknowledged', 'in_progress', 'resolved'
  final double latitude;
  final double longitude;
  final String? address;
  final String? district;
  final String? region;
  final String? constituency;
  final String? mp;
  final String? localGovernmentOffice;
  final List<String> imageUrls;
  final String reporterId;
  final String reporterName;
  final String? assignedTo;
  final String? assignedDepartment;
  final int upvotes;
  final int commentCount;
  final bool isAnonymous;
  final DateTime createdAt;
  final DateTime updatedAt;
  final DateTime? acknowledgedAt;
  final DateTime? resolvedAt;
  final String? resolutionNotes;
  final List<String> tags;
  final Map<String, dynamic>? metadata;
  final List<AgencyProgressUpdate> agencyProgressUpdates;

  IssueModel({
    required this.id,
    required this.title,
    required this.description,
    required this.category,
    this.status = 'submitted',
    required this.latitude,
    required this.longitude,
    this.address,
    this.district,
    this.region,
    this.constituency,
    this.mp,
    this.localGovernmentOffice,
    this.imageUrls = const [],
    required this.reporterId,
    required this.reporterName,
    this.assignedTo,
    this.assignedDepartment,
    this.upvotes = 0,
    this.commentCount = 0,
    this.isAnonymous = false,
    required this.createdAt,
    required this.updatedAt,
    this.acknowledgedAt,
    this.resolvedAt,
    this.resolutionNotes,
    this.tags = const [],
    this.metadata,
    this.agencyProgressUpdates = const [],
  });

  /// Create from JSON (local/API mode)
  factory IssueModel.fromJson(Map<String, dynamic> json) {
    return IssueModel(
      id: json['id'] ?? '',
      title: json['title'] ?? '',
      description: json['description'] ?? '',
      category: json['category'] ?? 'other',
      status: json['status'] ?? 'submitted',
      latitude: (json['latitude'] ?? 0.0).toDouble(),
      longitude: (json['longitude'] ?? 0.0).toDouble(),
      address: json['address'],
      district: json['district'],
      region: json['region'],
      constituency: json['constituency'],
      mp: json['mp'],
      localGovernmentOffice: json['localGovernmentOffice'],
      imageUrls: List<String>.from(json['imageUrls'] ?? []),
      reporterId: json['reporterId'] ?? '',
      reporterName: json['reporterName'] ?? 'Anonymous',
      assignedTo: json['assignedTo'],
      assignedDepartment: json['assignedDepartment'],
      upvotes: json['upvotes'] ?? 0,
      commentCount: json['commentCount'] ?? 0,
      isAnonymous: json['isAnonymous'] ?? false,
      createdAt: json['createdAt'] != null
          ? DateTime.parse(json['createdAt'] as String)
          : DateTime.now(),
      updatedAt: json['updatedAt'] != null
          ? DateTime.parse(json['updatedAt'] as String)
          : DateTime.now(),
      acknowledgedAt: json['acknowledgedAt'] != null
          ? DateTime.parse(json['acknowledgedAt'] as String)
          : null,
      resolvedAt: json['resolvedAt'] != null
          ? DateTime.parse(json['resolvedAt'] as String)
          : null,
      resolutionNotes: json['resolutionNotes'],
      tags: List<String>.from(json['tags'] ?? []),
      metadata: json['metadata'],
      agencyProgressUpdates: (json['agencyProgressUpdates'] as List?)
              ?.map((item) => AgencyProgressUpdate.fromJson(
                  item as Map<String, dynamic>))
              .toList() ??
          [],
    );
  }

  /// Convert to JSON for API
  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'title': title,
      'description': description,
      'category': category,
      'status': status,
      'latitude': latitude,
      'longitude': longitude,
      'address': address,
      'district': district,
      'region': region,
      'constituency': constituency,
      'mp': mp,
      'localGovernmentOffice': localGovernmentOffice,
      'imageUrls': imageUrls,
      'reporterId': reporterId,
      'reporterName': isAnonymous ? 'Anonymous' : reporterName,
      'assignedTo': assignedTo,
      'assignedDepartment': assignedDepartment,
      'upvotes': upvotes,
      'commentCount': commentCount,
      'isAnonymous': isAnonymous,
      'createdAt': createdAt.toIso8601String(),
      'updatedAt': updatedAt.toIso8601String(),
      'acknowledgedAt': acknowledgedAt?.toIso8601String(),
      'resolvedAt': resolvedAt?.toIso8601String(),
      'resolutionNotes': resolutionNotes,
      'tags': tags,
      'metadata': metadata,
      'agencyProgressUpdates':
          agencyProgressUpdates.map((update) => update.toJson()).toList(),
    };
  }

  /// Create a copy with updated fields
  IssueModel copyWith({
    String? id,
    String? title,
    String? description,
    String? category,
    String? status,
    double? latitude,
    double? longitude,
    String? address,
    String? district,
    String? region,
    String? constituency,
    String? mp,
    String? localGovernmentOffice,
    List<String>? imageUrls,
    String? reporterId,
    String? reporterName,
    String? assignedTo,
    String? assignedDepartment,
    int? upvotes,
    int? commentCount,
    bool? isAnonymous,
    DateTime? createdAt,
    DateTime? updatedAt,
    DateTime? acknowledgedAt,
    DateTime? resolvedAt,
    String? resolutionNotes,
    List<String>? tags,
    Map<String, dynamic>? metadata,
    List<AgencyProgressUpdate>? agencyProgressUpdates,
  }) {
    return IssueModel(
      id: id ?? this.id,
      title: title ?? this.title,
      description: description ?? this.description,
      category: category ?? this.category,
      status: status ?? this.status,
      latitude: latitude ?? this.latitude,
      longitude: longitude ?? this.longitude,
      address: address ?? this.address,
      district: district ?? this.district,
      region: region ?? this.region,
      constituency: constituency ?? this.constituency,
      mp: mp ?? this.mp,
      localGovernmentOffice:
          localGovernmentOffice ?? this.localGovernmentOffice,
      imageUrls: imageUrls ?? this.imageUrls,
      reporterId: reporterId ?? this.reporterId,
      reporterName: reporterName ?? this.reporterName,
      assignedTo: assignedTo ?? this.assignedTo,
      assignedDepartment: assignedDepartment ?? this.assignedDepartment,
      upvotes: upvotes ?? this.upvotes,
      commentCount: commentCount ?? this.commentCount,
      isAnonymous: isAnonymous ?? this.isAnonymous,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
      acknowledgedAt: acknowledgedAt ?? this.acknowledgedAt,
      resolvedAt: resolvedAt ?? this.resolvedAt,
      resolutionNotes: resolutionNotes ?? this.resolutionNotes,
      tags: tags ?? this.tags,
      metadata: metadata ?? this.metadata,
      agencyProgressUpdates:
          agencyProgressUpdates ?? this.agencyProgressUpdates,
    );
  }

  /// Check if issue is resolved
  bool get isResolved => status == 'resolved';

  /// Check if issue is in progress
  bool get isInProgress => status == 'in_progress';

  /// Get display name for reporter
  String get displayReporterName => isAnonymous ? 'Anonymous' : reporterName;

  /// Get status progress (0.0 to 1.0)
  double get statusProgress {
    switch (status) {
      case 'submitted':
        return 0.25;
      case 'acknowledged':
        return 0.50;
      case 'in_progress':
        return 0.75;
      case 'resolved':
        return 1.0;
      default:
        return 0.0;
    }
  }

  /// Get days since creation
  int get daysSinceCreation => DateTime.now().difference(createdAt).inDays;

  /// Get resolution time in days (if resolved)
  int? get resolutionDays {
    if (resolvedAt != null) {
      return resolvedAt!.difference(createdAt).inDays;
    }
    return null;
  }
}
