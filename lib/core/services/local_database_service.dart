import 'dart:convert';
import 'package:shared_preferences/shared_preferences.dart';
import '../../models/issue_model.dart';
import '../../models/comment_model.dart';
import '../utils/logger.dart';

/// Local database service using SharedPreferences for data persistence
class LocalDatabaseService {
  static const String _issuesKey = 'civic_lens_issues';
  static const String _commentsKey = 'civic_lens_comments';
  static const String _upvotesKey = 'civic_lens_upvotes';

  static LocalDatabaseService? _instance;
  SharedPreferences? _prefs;

  LocalDatabaseService._();

  static Future<LocalDatabaseService> getInstance() async {
    if (_instance == null) {
      _instance = LocalDatabaseService._();
      _instance!._prefs = await SharedPreferences.getInstance();
    }
    return _instance!;
  }

  // ==================== ISSUES ====================

  /// Get all issues
  Future<List<IssueModel>> getAllIssues() async {
    try {
      final String? data = _prefs?.getString(_issuesKey);
      if (data == null || data.isEmpty) {
        return [];
      }
      final List<dynamic> jsonList = json.decode(data);
      return jsonList.map((e) => IssueModel.fromJson(e)).toList();
    } catch (e) {
      AppLogger.error('Failed to get issues: $e', error: e);
      return [];
    }
  }

  /// Save issue
  Future<String> saveIssue(IssueModel issue) async {
    try {
      final issues = await getAllIssues();

      // Generate ID if empty
      final String issueId = issue.id.isEmpty
          ? 'issue_${DateTime.now().millisecondsSinceEpoch}'
          : issue.id;

      final newIssue = issue.copyWith(id: issueId);

      // Check if issue exists (update) or new (create)
      final existingIndex = issues.indexWhere((i) => i.id == issueId);
      if (existingIndex >= 0) {
        issues[existingIndex] = newIssue;
      } else {
        issues.insert(0, newIssue); // Add new issues at the beginning
      }

      await _saveIssues(issues);
      AppLogger.log('Saved issue: $issueId');
      return issueId;
    } catch (e) {
      AppLogger.error('Failed to save issue: $e', error: e);
      rethrow;
    }
  }

  /// Get issue by ID
  Future<IssueModel?> getIssue(String issueId) async {
    final issues = await getAllIssues();
    try {
      return issues.firstWhere((i) => i.id == issueId);
    } catch (e) {
      return null;
    }
  }

  /// Get issues by reporter
  Future<List<IssueModel>> getIssuesByReporter(String reporterId) async {
    final issues = await getAllIssues();
    return issues.where((i) => i.reporterId == reporterId).toList();
  }

  /// Get issues with filters
  Future<List<IssueModel>> getIssuesFiltered({
    String? category,
    String? status,
    String? district,
  }) async {
    var issues = await getAllIssues();

    if (category != null && category.isNotEmpty) {
      issues = issues.where((i) => i.category == category).toList();
    }
    if (status != null && status.isNotEmpty) {
      issues = issues.where((i) => i.status == status).toList();
    }
    if (district != null && district.isNotEmpty) {
      issues = issues.where((i) => i.district == district).toList();
    }

    // Sort by creation date (newest first)
    issues.sort((a, b) => b.createdAt.compareTo(a.createdAt));
    return issues;
  }

  /// Get trending issues (most upvoted)
  Future<List<IssueModel>> getTrendingIssues({int limit = 10}) async {
    var issues = await getAllIssues();
    issues.sort((a, b) => b.upvotes.compareTo(a.upvotes));
    return issues.take(limit).toList();
  }

  /// Update issue
  Future<void> updateIssue(String issueId, Map<String, dynamic> updates) async {
    final issues = await getAllIssues();
    final index = issues.indexWhere((i) => i.id == issueId);

    if (index >= 0) {
      final currentJson = issues[index].toJson();
      currentJson.addAll(updates);
      currentJson['updatedAt'] = DateTime.now().toIso8601String();
      issues[index] = IssueModel.fromJson(currentJson);
      await _saveIssues(issues);
    }
  }

  /// Delete issue
  Future<void> deleteIssue(String issueId) async {
    final issues = await getAllIssues();
    issues.removeWhere((i) => i.id == issueId);
    await _saveIssues(issues);
  }

  Future<void> _saveIssues(List<IssueModel> issues) async {
    final jsonList = issues.map((e) => e.toJson()).toList();
    await _prefs?.setString(_issuesKey, json.encode(jsonList));
  }

  // ==================== UPVOTES ====================

  /// Toggle upvote
  Future<void> upvoteIssue(String issueId, String odieI) async {
    final upvotes = await _getUpvotes();
    final key = '${issueId}_$odieI';

    final issues = await getAllIssues();
    final index = issues.indexWhere((i) => i.id == issueId);

    if (index >= 0) {
      int currentUpvotes = issues[index].upvotes;

      if (upvotes.contains(key)) {
        // Remove upvote
        upvotes.remove(key);
        currentUpvotes = currentUpvotes > 0 ? currentUpvotes - 1 : 0;
      } else {
        // Add upvote
        upvotes.add(key);
        currentUpvotes += 1;
      }

      await updateIssue(issueId, {'upvotes': currentUpvotes});
      await _saveUpvotes(upvotes);
    }
  }

  /// Check if user has upvoted
  Future<bool> hasUpvoted(String issueId, String odieI) async {
    final upvotes = await _getUpvotes();
    return upvotes.contains('${issueId}_$odieI');
  }

  Future<Set<String>> _getUpvotes() async {
    final String? data = _prefs?.getString(_upvotesKey);
    if (data == null || data.isEmpty) return {};
    return Set<String>.from(json.decode(data));
  }

  Future<void> _saveUpvotes(Set<String> upvotes) async {
    await _prefs?.setString(_upvotesKey, json.encode(upvotes.toList()));
  }

  // ==================== COMMENTS ====================

  /// Get comments for an issue
  Future<List<CommentModel>> getComments(String issueId) async {
    try {
      final String? data = _prefs?.getString(_commentsKey);
      if (data == null || data.isEmpty) return [];

      final List<dynamic> jsonList = json.decode(data);
      final allComments = jsonList
          .map((e) => CommentModel.fromJson(e))
          .toList();
      return allComments.where((c) => c.issueId == issueId).toList()
        ..sort((a, b) => a.createdAt.compareTo(b.createdAt));
    } catch (e) {
      AppLogger.error('Failed to get comments: $e', error: e);
      return [];
    }
  }

  /// Add comment
  Future<String> addComment(CommentModel comment) async {
    try {
      final String? data = _prefs?.getString(_commentsKey);
      List<dynamic> jsonList = [];
      if (data != null && data.isNotEmpty) {
        jsonList = json.decode(data);
      }

      final commentId = 'comment_${DateTime.now().millisecondsSinceEpoch}';
      final newComment = CommentModel(
        id: commentId,
        issueId: comment.issueId,
        userId: comment.userId,
        userName: comment.userName,
        userPhotoUrl: comment.userPhotoUrl,
        content: comment.content,
        isOfficial: comment.isOfficial,
        createdAt: comment.createdAt,
      );

      jsonList.add(newComment.toJson());
      await _prefs?.setString(_commentsKey, json.encode(jsonList));

      // Update comment count on issue
      final issues = await getAllIssues();
      final issueIndex = issues.indexWhere((i) => i.id == comment.issueId);
      if (issueIndex >= 0) {
        await updateIssue(comment.issueId, {
          'commentCount': issues[issueIndex].commentCount + 1,
        });
      }

      return commentId;
    } catch (e) {
      AppLogger.error('Failed to add comment: $e', error: e);
      rethrow;
    }
  }

  // ==================== STATS ====================

  /// Get issue statistics
  Future<Map<String, dynamic>> getIssueStats() async {
    final issues = await getAllIssues();

    final Map<String, int> byStatus = {};
    final Map<String, int> byCategory = {};

    for (final issue in issues) {
      byStatus[issue.status] = (byStatus[issue.status] ?? 0) + 1;
      byCategory[issue.category] = (byCategory[issue.category] ?? 0) + 1;
    }

    final resolved = byStatus['resolved'] ?? 0;
    final total = issues.length;
    final resolutionRate = total > 0
        ? (resolved / total * 100).toStringAsFixed(1)
        : '0.0';

    return {
      'total': total,
      'resolved': resolved,
      'inProgress': byStatus['in_progress'] ?? 0,
      'submitted': byStatus['submitted'] ?? 0,
      'acknowledged': byStatus['acknowledged'] ?? 0,
      'resolutionRate': resolutionRate,
      'categories': byCategory,
    };
  }

  /// Clear all data (for testing)
  Future<void> clearAll() async {
    await _prefs?.remove(_issuesKey);
    await _prefs?.remove(_commentsKey);
    await _prefs?.remove(_upvotesKey);
  }
}
