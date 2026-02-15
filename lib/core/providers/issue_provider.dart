import 'dart:io';
import 'package:flutter/foundation.dart';
import 'package:geolocator/geolocator.dart';
import '../../models/issue_model.dart';
import '../../models/comment_model.dart';
import '../services/issue_service.dart';
import '../services/location_service.dart';
import '../services/image_service.dart';
import '../services/local_database_service.dart';
import '../utils/logger.dart';

/// Provider for issue state management
class IssueProvider with ChangeNotifier {
  final IssueService _issueService = IssueService();
  final LocationService _locationService = LocationService();
  final ImageService _imageService = ImageService();
  LocalDatabaseService? _localDb;

  List<IssueModel> _issues = [];
  List<IssueModel> _myIssues = [];
  List<IssueModel> _trendingIssues = [];
  IssueModel? _selectedIssue;
  List<CommentModel> _comments = [];

  bool _isLoading = false;
  bool _isSubmitting = false;
  String? _error;

  // Filters
  String? _categoryFilter;
  String? _statusFilter;
  String? _districtFilter;

  // Current location
  Position? _currentLocation;
  String? _currentAddress;

  // Filter getters
  String? get districtFilter => _districtFilter;

  // Getters
  List<IssueModel> get issues => _issues;
  List<IssueModel> get myIssues => _myIssues;
  List<IssueModel> get trendingIssues => _trendingIssues;
  IssueModel? get selectedIssue => _selectedIssue;
  List<CommentModel> get comments => _comments;
  bool get isLoading => _isLoading;
  bool get isSubmitting => _isSubmitting;
  String? get error => _error;
  String? get categoryFilter => _categoryFilter;
  String? get statusFilter => _statusFilter;
  Position? get currentLocation => _currentLocation;
  String? get currentAddress => _currentAddress;

  /// Initialize the local database
  Future<void> _initDb() async {
    _localDb ??= await LocalDatabaseService.getInstance();
  }

  /// Load issues with optional filters
  Future<void> loadIssues() async {
    _setLoading(true);

    try {
      await _initDb();

      // Load real issues from local database
      final realIssues = await _localDb!.getIssuesFiltered(
        category: _categoryFilter,
        status: _statusFilter,
        district: _districtFilter,
      );

      // Combine with demo issues if no real issues exist
      if (realIssues.isEmpty) {
        _issues = _getDemoIssues();
      } else {
        _issues = realIssues;
      }
    } catch (e) {
      AppLogger.error('Failed to load issues: $e', error: e);
      _issues = _getDemoIssues();
    }

    _setLoading(false);
    notifyListeners();
  }

  /// Load user's reported issues
  Future<void> loadMyIssues(String reporterId) async {
    try {
      await _initDb();
      _myIssues = await _localDb!.getIssuesByReporter(reporterId);
    } catch (e) {
      AppLogger.error('Failed to load my issues: $e', error: e);
      _myIssues = [];
    }
    notifyListeners();
  }

  /// Load trending issues
  Future<void> loadTrendingIssues() async {
    try {
      await _initDb();
      final realIssues = await _localDb!.getTrendingIssues();

      if (realIssues.isEmpty) {
        _trendingIssues = _getDemoIssues()
            .where((issue) => issue.upvotes > 5)
            .toList();
      } else {
        _trendingIssues = realIssues;
      }
    } catch (e) {
      AppLogger.error('Failed to load trending issues: $e', error: e);
      _trendingIssues = _getDemoIssues()
          .where((issue) => issue.upvotes > 5)
          .toList();
    }
    notifyListeners();
  }

  /// Get issue details
  Future<void> getIssueDetails(String issueId) async {
    _setLoading(true);
    try {
      await _initDb();
      _selectedIssue = await _localDb!.getIssue(issueId);

      // If not found locally, try demo issues
      if (_selectedIssue == null) {
        try {
          _selectedIssue = _getDemoIssues().firstWhere((i) => i.id == issueId);
        } catch (e) {
          // Not found in demo either
        }
      }

      await _loadComments(issueId);
    } catch (e) {
      _setError('Failed to load issue details: $e');
    }
    _setLoading(false);
  }

  /// Load comments for an issue
  Future<void> _loadComments(String issueId) async {
    try {
      await _initDb();
      _comments = await _localDb!.getComments(issueId);
      notifyListeners();
    } catch (e) {
      AppLogger.error('Failed to load comments: $e', error: e);
    }
  }

  /// Create new issue
  Future<String?> createIssue({
    required String title,
    required String description,
    required String category,
    required String reporterId,
    required String reporterName,
    required double latitude,
    required double longitude,
    String? address,
    String? district,
    String? region,
    String? constituency,
    String? mp,
    List<File> images = const [],
    bool isAnonymous = false,
  }) async {
    _setSubmitting(true);
    _clearError();

    try {
      // Create issue first to get ID
      final now = DateTime.now();
      final issue = IssueModel(
        id: '', // Will be assigned by local database
        title: title,
        description: description,
        category: category.toLowerCase(),
        status: 'submitted',
        latitude: latitude,
        longitude: longitude,
        address: address,
        district: district,
        region: region,
        constituency: constituency,
        mp: mp,
        reporterId: reporterId,
        reporterName: reporterName,
        isAnonymous: isAnonymous,
        createdAt: now,
        updatedAt: now,
      );

      // Save to local database
      await _initDb();
      final issueId = await _localDb!.saveIssue(issue);

      // Upload images if any
      if (images.isNotEmpty) {
        final imageUrls = await _imageService.uploadIssueImages(
          images,
          issueId: issueId,
        );

        if (imageUrls.isNotEmpty) {
          await _localDb!.updateIssue(issueId, {'imageUrls': imageUrls});
        }
      }

      // Refresh the issues list
      await loadIssues();
      await loadMyIssues(reporterId);

      _setSubmitting(false);
      return issueId;
    } catch (e) {
      _setError('Failed to create issue: $e');
      _setSubmitting(false);
      return null;
    }
  }

  /// Upvote an issue
  Future<void> upvoteIssue(String issueId, String odieI) async {
    try {
      await _initDb();
      await _localDb!.upvoteIssue(issueId, odieI);
      await loadIssues(); // Refresh to show updated upvote count
    } catch (e) {
      _setError('Failed to upvote: $e');
    }
  }

  /// Check if user has upvoted
  Future<bool> hasUpvoted(String issueId, String odieI) async {
    try {
      await _initDb();
      return await _localDb!.hasUpvoted(issueId, odieI);
    } catch (e) {
      return false;
    }
  }

  /// Add comment to issue
  Future<bool> addComment({
    required String issueId,
    required String userId,
    required String userName,
    required String content,
    String? userPhotoUrl,
    bool isOfficial = false,
  }) async {
    try {
      final comment = CommentModel(
        id: '',
        issueId: issueId,
        userId: userId,
        userName: userName,
        userPhotoUrl: userPhotoUrl,
        content: content,
        isOfficial: isOfficial,
        createdAt: DateTime.now(),
      );

      await _initDb();
      await _localDb!.addComment(comment);
      await _loadComments(issueId);
      return true;
    } catch (e) {
      _setError('Failed to add comment: $e');
      return false;
    }
  }

  /// Update issue status (for officials)
  Future<bool> updateIssueStatus(
    String issueId,
    String newStatus, {
    String? resolutionNotes,
  }) async {
    try {
      await _initDb();
      final updates = <String, dynamic>{
        'status': newStatus,
        'updatedAt': DateTime.now().toIso8601String(),
      };
      if (resolutionNotes != null) {
        updates['resolutionNotes'] = resolutionNotes;
      }
      if (newStatus == 'resolved') {
        updates['resolvedAt'] = DateTime.now().toIso8601String();
      }
      await _localDb!.updateIssue(issueId, updates);
      await getIssueDetails(issueId);
      return true;
    } catch (e) {
      _setError('Failed to update status: $e');
      return false;
    }
  }

  /// Get current location
  Future<void> getCurrentLocation() async {
    try {
      _currentLocation = await _locationService.getCurrentLocation();
      if (_currentLocation != null) {
        _currentAddress = await _locationService.getAddressFromCoordinates(
          _currentLocation!.latitude,
          _currentLocation!.longitude,
        );
      }
      notifyListeners();
    } catch (e) {
      AppLogger.error('Failed to get location: $e', error: e);
    }
  }

  /// Set filters
  void setFilters({String? category, String? status, String? district}) {
    _categoryFilter = category;
    _statusFilter = status;
    _districtFilter = district;
    loadIssues();
  }

  /// Clear filters
  void clearFilters() {
    _categoryFilter = null;
    _statusFilter = null;
    _districtFilter = null;
    loadIssues();
  }

  /// Get issue statistics
  Future<Map<String, dynamic>> getStatistics() async {
    try {
      await _initDb();
      return await _localDb!.getIssueStats();
    } catch (e) {
      return _issueService.getIssueStats();
    }
  }

  /// Clear selected issue
  void clearSelectedIssue() {
    _selectedIssue = null;
    _comments = [];
    notifyListeners();
  }

  // Private helpers
  void _setLoading(bool value) {
    _isLoading = value;
    notifyListeners();
  }

  void _setSubmitting(bool value) {
    _isSubmitting = value;
    notifyListeners();
  }

  void _setError(String? error) {
    _error = error;
    notifyListeners();
  }

  void _clearError() {
    _error = null;
  }

  /// Generate demo issues for showcase
  List<IssueModel> _getDemoIssues() {
    final now = DateTime.now();
    return [
      IssueModel(
        id: 'demo_issue_1',
        title: 'Pothole on Ring Road',
        description:
            'There\'s a large pothole on Ring Road near the hospital that needs immediate attention.',
        category: 'Roads',
        status: 'In Progress',
        latitude: 5.6037,
        longitude: -0.1869,
        address: 'Ring Road, Accra',
        district: 'Accra Metropolitan',
        reporterId: 'demo_user_001',
        reporterName: 'John Doe',
        imageUrls: [],
        upvotes: 12,
        commentCount: 5,
        createdAt: now.subtract(const Duration(days: 2)),
        updatedAt: now.subtract(const Duration(days: 1)),
      ),
      IssueModel(
        id: 'demo_issue_2',
        title: 'Broken Street Light',
        description:
            'Street light at Osu Commercial area has been broken for weeks.',
        category: 'Utilities',
        status: 'Acknowledged',
        latitude: 5.5806,
        longitude: -0.1853,
        address: 'Osu Commercial Area, Accra',
        district: 'Accra Metropolitan',
        reporterId: 'demo_user_002',
        reporterName: 'Jane Smith',
        imageUrls: [],
        upvotes: 8,
        commentCount: 3,
        createdAt: now.subtract(const Duration(days: 4)),
        updatedAt: now.subtract(const Duration(days: 3)),
      ),
      IssueModel(
        id: 'demo_issue_3',
        title: 'Overflowing Drainage System',
        description:
            'Drainage near Makola market is overflowing causing sanitation issues.',
        category: 'Sanitation',
        status: 'Resolved',
        latitude: 5.5520,
        longitude: -0.2144,
        address: 'Makola Market, Accra',
        district: 'Accra Metropolitan',
        reporterId: 'demo_user_003',
        reporterName: 'Kwame Asare',
        imageUrls: [],
        upvotes: 15,
        commentCount: 8,
        createdAt: now.subtract(const Duration(days: 5)),
        updatedAt: now.subtract(const Duration(days: 2)),
      ),
      IssueModel(
        id: 'demo_issue_4',
        title: 'Traffic Light Malfunction',
        description:
            'Traffic light at Achimota roundabout is not functioning properly, causing traffic congestion.',
        category: 'Safety',
        status: 'Submitted',
        latitude: 5.6200,
        longitude: -0.2000,
        address: 'Achimota Roundabout, Accra',
        district: 'Accra Metropolitan',
        reporterId: 'demo_user_004',
        reporterName: 'Ama Boateng',
        imageUrls: [],
        upvotes: 20,
        commentCount: 12,
        createdAt: now.subtract(const Duration(days: 1)),
        updatedAt: now,
      ),
      IssueModel(
        id: 'demo_issue_5',
        title: 'Damaged Water Pipe',
        description:
            'Water leaking from a damaged pipe on High Street, causing water wastage.',
        category: 'Utilities',
        status: 'In Progress',
        latitude: 5.5550,
        longitude: -0.2050,
        address: 'High Street, Accra',
        district: 'Accra Metropolitan',
        reporterId: 'demo_user_005',
        reporterName: 'Kofi Mensah',
        imageUrls: [],
        upvotes: 6,
        commentCount: 2,
        createdAt: now.subtract(const Duration(days: 3)),
        updatedAt: now.subtract(const Duration(days: 2)),
      ),
      IssueModel(
        id: 'demo_issue_6',
        title: 'Abandoned Building',
        description:
            'Old building in Jamestown has become a haven for illegal activities.',
        category: 'Safety',
        status: 'Acknowledged',
        latitude: 5.5450,
        longitude: -0.2150,
        address: 'Jamestown, Accra',
        district: 'Accra Metropolitan',
        reporterId: 'demo_user_006',
        reporterName: 'Abena Agyeman',
        imageUrls: [],
        upvotes: 25,
        commentCount: 10,
        createdAt: now.subtract(const Duration(days: 6)),
        updatedAt: now.subtract(const Duration(days: 4)),
      ),
    ];
  }
}
