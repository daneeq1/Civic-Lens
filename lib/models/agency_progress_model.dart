/// Model representing progress update from an agency
class AgencyProgressUpdate {
  final String agencyId;
  final String agencyName;
  final String status; // 'received', 'reviewing', 'in_progress', 'completed', 'on_hold'
  final String message;
  final DateTime timestamp;
  final String? contactPerson;
  final String? contactPhone;
  final String? contactEmail;
  final double? estimatedCompletionPercentage;
  final String? estimatedCompletionDate;
  final List<String>? attachmentUrls;

  AgencyProgressUpdate({
    required this.agencyId,
    required this.agencyName,
    required this.status,
    required this.message,
    required this.timestamp,
    this.contactPerson,
    this.contactPhone,
    this.contactEmail,
    this.estimatedCompletionPercentage,
    this.estimatedCompletionDate,
    this.attachmentUrls = const [],
  });

  /// Create from JSON
  factory AgencyProgressUpdate.fromJson(Map<String, dynamic> json) {
    return AgencyProgressUpdate(
      agencyId: json['agencyId'] ?? '',
      agencyName: json['agencyName'] ?? 'Unknown Agency',
      status: json['status'] ?? 'received',
      message: json['message'] ?? '',
      timestamp: json['timestamp'] != null
          ? DateTime.parse(json['timestamp'] as String)
          : DateTime.now(),
      contactPerson: json['contactPerson'],
      contactPhone: json['contactPhone'],
      contactEmail: json['contactEmail'],
      estimatedCompletionPercentage:
          (json['estimatedCompletionPercentage'] ?? 0.0).toDouble(),
      estimatedCompletionDate: json['estimatedCompletionDate'],
      attachmentUrls: List<String>.from(json['attachmentUrls'] ?? []),
    );
  }

  /// Convert to JSON
  Map<String, dynamic> toJson() {
    return {
      'agencyId': agencyId,
      'agencyName': agencyName,
      'status': status,
      'message': message,
      'timestamp': timestamp.toIso8601String(),
      'contactPerson': contactPerson,
      'contactPhone': contactPhone,
      'contactEmail': contactEmail,
      'estimatedCompletionPercentage': estimatedCompletionPercentage,
      'estimatedCompletionDate': estimatedCompletionDate,
      'attachmentUrls': attachmentUrls,
    };
  }

  /// Get status display label
  String get statusLabel {
    switch (status) {
      case 'received':
        return 'Received';
      case 'reviewing':
        return 'Under Review';
      case 'in_progress':
        return 'In Progress';
      case 'completed':
        return 'Completed';
      case 'on_hold':
        return 'On Hold';
      default:
        return 'Unknown';
    }
  }

  /// Get status color code (hex)
  String get statusColor {
    switch (status) {
      case 'received':
        return '#2196F3'; // Blue
      case 'reviewing':
        return '#FF9800'; // Orange
      case 'in_progress':
        return '#FFC107'; // Amber
      case 'completed':
        return '#4CAF50'; // Green
      case 'on_hold':
        return '#F44336'; // Red
      default:
        return '#9E9E9E'; // Grey
    }
  }
}
