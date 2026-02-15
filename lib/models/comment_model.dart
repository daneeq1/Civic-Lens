/// Model representing a comment on an issue
class CommentModel {
  final String id;
  final String issueId;
  final String userId;
  final String userName;
  final String? userPhotoUrl;
  final String content;
  final bool isOfficial; // Whether comment is from government official
  final DateTime createdAt;
  final DateTime? updatedAt;
  final bool isEdited;
  final String? parentId; // For nested replies

  CommentModel({
    required this.id,
    required this.issueId,
    required this.userId,
    required this.userName,
    this.userPhotoUrl,
    required this.content,
    this.isOfficial = false,
    required this.createdAt,
    this.updatedAt,
    this.isEdited = false,
    this.parentId,
  });

  /// Create from Firestore document
  factory CommentModel.fromJson(Map<String, dynamic> json) {
    return CommentModel(
      id: json['id'] ?? '',
      issueId: json['issueId'] ?? '',
      userId: json['userId'] ?? '',
      userName: json['userName'] ?? 'Unknown',
      userPhotoUrl: json['userPhotoUrl'],
      content: json['content'] ?? '',
      isOfficial: json['isOfficial'] ?? false,
      createdAt: json['createdAt'] != null
          ? DateTime.parse(json['createdAt'] as String)
          : DateTime.now(),
      updatedAt: json['updatedAt'] != null
          ? DateTime.parse(json['updatedAt'] as String)
          : null,
      isEdited: json['isEdited'] ?? false,
      parentId: json['parentId'],
    );
  }

  /// Convert to JSON for API
  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'issueId': issueId,
      'userId': userId,
      'userName': userName,
      'userPhotoUrl': userPhotoUrl,
      'content': content,
      'isOfficial': isOfficial,
      'createdAt': createdAt.toIso8601String(),
      'updatedAt': updatedAt?.toIso8601String(),
      'isEdited': isEdited,
      'parentId': parentId,
    };
  }

  /// Create a copy with updated fields
  CommentModel copyWith({
    String? id,
    String? issueId,
    String? userId,
    String? userName,
    String? userPhotoUrl,
    String? content,
    bool? isOfficial,
    DateTime? createdAt,
    DateTime? updatedAt,
    bool? isEdited,
    String? parentId,
  }) {
    return CommentModel(
      id: id ?? this.id,
      issueId: issueId ?? this.issueId,
      userId: userId ?? this.userId,
      userName: userName ?? this.userName,
      userPhotoUrl: userPhotoUrl ?? this.userPhotoUrl,
      content: content ?? this.content,
      isOfficial: isOfficial ?? this.isOfficial,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
      isEdited: isEdited ?? this.isEdited,
      parentId: parentId ?? this.parentId,
    );
  }

  /// Get initials for avatar
  String get initials {
    final names = userName.split(' ');
    if (names.length >= 2) {
      return '${names[0][0]}${names[1][0]}'.toUpperCase();
    }
    return userName.isNotEmpty ? userName[0].toUpperCase() : 'U';
  }
}


/// Model representing a vote on an issue
class VoteModel {
  final String id;
  final String issueId;
  final String odieI;
  final DateTime createdAt;

  VoteModel({
    required this.id,
    required this.issueId,
    required this.odieI,
    required this.createdAt,
  });

  /// Create from JSON (local/API mode)
  factory VoteModel.fromJson(Map<String, dynamic> json) {
    return VoteModel(
      id: json['id'] ?? '',
      issueId: json['issueId'] ?? '',
      odieI: json['userId'] ?? '',
      createdAt: json['createdAt'] != null
          ? DateTime.parse(json['createdAt'] as String)
          : DateTime.now(),
    );
  }

  /// Convert to JSON for API
  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'issueId': issueId,
      'userId': odieI,
      'createdAt': createdAt.toIso8601String(),
    };
  }
}
