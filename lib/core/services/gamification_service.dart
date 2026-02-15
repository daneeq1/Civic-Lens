import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// Badge types for gamification
enum BadgeType {
  // Participation badges
  firstReport('First Report', 'Reported your first civic issue', 'first_report', 10),
  tenReports('Active Citizen', 'Reported 10 civic issues', 'ten_reports', 50),
  fiftyReports('Civic Champion', 'Reported 50 civic issues', 'fifty_reports', 200),
  hundredReports('Community Hero', 'Reported 100 civic issues', 'hundred_reports', 500),
  
  // Engagement badges
  firstComment('Contributor', 'Left your first comment', 'first_comment', 5),
  helpfulCitizen('Helpful Citizen', 'Received 10 votes on your reports', 'helpful', 30),
  influencer('Influencer', 'Received 50 votes on your reports', 'influencer', 100),
  
  // Education badges
  quizCompleted('Quiz Whiz', 'Completed your first civic quiz', 'quiz_first', 15),
  quizMaster('Quiz Master', 'Scored 100% on 5 quizzes', 'quiz_master', 75),
  civicScholar('Civic Scholar', 'Completed all civic education modules', 'scholar', 200),
  
  // Verification badges
  verified('Verified Citizen', 'Verified identity with Ghana Card', 'verified', 100),
  
  // Special badges
  earlyAdopter('Early Adopter', 'Joined CivicLens in the first month', 'early', 50),
  streak7('Week Warrior', '7-day activity streak', 'streak_7', 25),
  streak30('Monthly Champion', '30-day activity streak', 'streak_30', 100);

  final String name;
  final String description;
  final String code;
  final int points;

  const BadgeType(this.name, this.description, this.code, this.points);
}

/// User badge with earned date
class UserBadge {
  final BadgeType badge;
  final DateTime earnedAt;
  final String? issueId; // Related issue if applicable

  UserBadge({
    required this.badge,
    DateTime? earnedAt,
    this.issueId,
  }) : earnedAt = earnedAt ?? DateTime.now();

  Map<String, dynamic> toJson() => {
    'badge': badge.code,
    'earnedAt': earnedAt.toIso8601String(),
    'issueId': issueId,
  };

  factory UserBadge.fromJson(Map<String, dynamic> json) {
    return UserBadge(
      badge: BadgeType.values.firstWhere((b) => b.code == json['badge']),
      earnedAt: DateTime.parse(json['earnedAt']),
      issueId: json['issueId'],
    );
  }
}

/// Quiz question for civic education
class QuizQuestion {
  final String id;
  final String question;
  final List<String> options;
  final int correctIndex;
  final String explanation;
  final String category;

  QuizQuestion({
    required this.id,
    required this.question,
    required this.options,
    required this.correctIndex,
    required this.explanation,
    required this.category,
  });
}

/// Civic education module
class EducationModule {
  final String id;
  final String title;
  final String description;
  final String category;
  final List<String> content;
  final List<QuizQuestion> quiz;
  final int points;
  final String iconName;

  EducationModule({
    required this.id,
    required this.title,
    required this.description,
    required this.category,
    required this.content,
    required this.quiz,
    required this.points,
    this.iconName = 'school',
  });
}

/// Challenge for user engagement
class Challenge {
  final String id;
  final String title;
  final String description;
  final int targetCount;
  final int currentCount;
  final int points;
  final DateTime? expiresAt;
  final bool isCompleted;

  Challenge({
    required this.id,
    required this.title,
    required this.description,
    required this.targetCount,
    this.currentCount = 0,
    required this.points,
    this.expiresAt,
    this.isCompleted = false,
  });

  double get progress => targetCount > 0 ? currentCount / targetCount : 0;
}

/// Leaderboard entry
class LeaderboardEntry {
  final String rank;
  final String userId;
  final String displayName;
  final String? photoUrl;
  final int points;
  final int issuesReported;
  final int badgeCount;

  LeaderboardEntry({
    required this.rank,
    required this.userId,
    required this.displayName,
    this.photoUrl,
    required this.points,
    required this.issuesReported,
    required this.badgeCount,
  });
}

/// Service for gamification and civic education
class GamificationService extends ChangeNotifier {
  static const String _pointsKey = 'user_points';
  // ignore: unused_field
  static const String _badgesKey = 'user_badges';
  static const String _streakKey = 'activity_streak';
  static const String _lastActivityKey = 'last_activity';

  int _points = 0;
  int _streak = 0;
  final List<UserBadge> _badges = [];
  final List<Challenge> _activeChallenges = [];
  final List<EducationModule> _modules = [];
  DateTime? _lastActivity;
  bool _isInitialized = false;

  // Getters
  int get points => _points;
  int get streak => _streak;
  List<UserBadge> get badges => List.unmodifiable(_badges);
  List<Challenge> get activeChallenges => List.unmodifiable(_activeChallenges);
  List<EducationModule> get educationModules => List.unmodifiable(_modules);
  bool get isInitialized => _isInitialized;

  /// Get user level based on points
  int get level {
    if (_points < 100) return 1;
    if (_points < 300) return 2;
    if (_points < 600) return 3;
    if (_points < 1000) return 4;
    if (_points < 1500) return 5;
    if (_points < 2500) return 6;
    if (_points < 4000) return 7;
    if (_points < 6000) return 8;
    if (_points < 9000) return 9;
    return 10;
  }

  /// Get points needed for next level
  int get pointsToNextLevel {
    final levelThresholds = [100, 300, 600, 1000, 1500, 2500, 4000, 6000, 9000, 15000];
    if (level >= 10) return 0;
    return levelThresholds[level] - _points;
  }

  /// Get level title
  String get levelTitle {
    final titles = [
      'Newcomer',
      'Participant',
      'Contributor',
      'Advocate',
      'Influencer',
      'Leader',
      'Champion',
      'Expert',
      'Master',
      'Civic Legend',
    ];
    return titles[level - 1];
  }

  /// Initialize gamification service
  Future<void> initialize(String userId) async {
    try {
      final prefs = await SharedPreferences.getInstance();
      
      _points = prefs.getInt('${_pointsKey}_$userId') ?? 0;
      _streak = prefs.getInt('${_streakKey}_$userId') ?? 0;
      
      final lastActivityStr = prefs.getString('${_lastActivityKey}_$userId');
      if (lastActivityStr != null) {
        _lastActivity = DateTime.parse(lastActivityStr);
      }

      _loadEducationModules();
      _loadActiveChallenges();
      
      _isInitialized = true;
      notifyListeners();
      debugPrint('GamificationService initialized: $_points points, Level $level');
    } catch (e) {
      debugPrint('Gamification init error: $e');
      _isInitialized = true;
    }
  }

  /// Add points and check for new badges
  Future<List<UserBadge>> addPoints(int points, {String? reason, String? userId}) async {
    _points += points;
    final newBadges = <UserBadge>[];
    
    // Update streak
    await _updateStreak();
    
    // Save points
    if (userId != null) {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setInt('${_pointsKey}_$userId', _points);
    }
    
    notifyListeners();
    debugPrint('Added $points points ($reason). Total: $_points');
    
    return newBadges;
  }

  /// Update activity streak
  Future<void> _updateStreak() async {
    final now = DateTime.now();
    final today = DateTime(now.year, now.month, now.day);
    
    if (_lastActivity != null) {
      final lastDay = DateTime(
        _lastActivity!.year,
        _lastActivity!.month,
        _lastActivity!.day,
      );
      
      final difference = today.difference(lastDay).inDays;
      
      if (difference == 1) {
        // Consecutive day - increase streak
        _streak++;
      } else if (difference > 1) {
        // Streak broken
        _streak = 1;
      }
      // Same day - no change
    } else {
      _streak = 1;
    }
    
    _lastActivity = now;
    
    // Check for streak badges
    if (_streak == 7) {
      await awardBadge(BadgeType.streak7);
    } else if (_streak == 30) {
      await awardBadge(BadgeType.streak30);
    }
  }

  /// Award a badge to user
  Future<UserBadge?> awardBadge(BadgeType badge, {String? issueId}) async {
    // Check if already earned
    if (_badges.any((b) => b.badge == badge)) {
      return null;
    }

    final userBadge = UserBadge(
      badge: badge,
      issueId: issueId,
    );

    _badges.add(userBadge);
    _points += badge.points;
    
    notifyListeners();
    debugPrint('Badge awarded: ${badge.name} (+${badge.points} points)');
    
    return userBadge;
  }

  /// Check and award badges based on actions
  Future<List<UserBadge>> checkBadges({
    required int reportCount,
    required int voteCount,
    required int commentCount,
    bool isVerified = false,
  }) async {
    final newBadges = <UserBadge>[];

    // Report badges
    if (reportCount >= 1 && !_hasBadge(BadgeType.firstReport)) {
      final badge = await awardBadge(BadgeType.firstReport);
      if (badge != null) newBadges.add(badge);
    }
    if (reportCount >= 10 && !_hasBadge(BadgeType.tenReports)) {
      final badge = await awardBadge(BadgeType.tenReports);
      if (badge != null) newBadges.add(badge);
    }
    if (reportCount >= 50 && !_hasBadge(BadgeType.fiftyReports)) {
      final badge = await awardBadge(BadgeType.fiftyReports);
      if (badge != null) newBadges.add(badge);
    }
    if (reportCount >= 100 && !_hasBadge(BadgeType.hundredReports)) {
      final badge = await awardBadge(BadgeType.hundredReports);
      if (badge != null) newBadges.add(badge);
    }

    // Comment badge
    if (commentCount >= 1 && !_hasBadge(BadgeType.firstComment)) {
      final badge = await awardBadge(BadgeType.firstComment);
      if (badge != null) newBadges.add(badge);
    }

    // Vote badges
    if (voteCount >= 10 && !_hasBadge(BadgeType.helpfulCitizen)) {
      final badge = await awardBadge(BadgeType.helpfulCitizen);
      if (badge != null) newBadges.add(badge);
    }
    if (voteCount >= 50 && !_hasBadge(BadgeType.influencer)) {
      final badge = await awardBadge(BadgeType.influencer);
      if (badge != null) newBadges.add(badge);
    }

    // Verification badge
    if (isVerified && !_hasBadge(BadgeType.verified)) {
      final badge = await awardBadge(BadgeType.verified);
      if (badge != null) newBadges.add(badge);
    }

    return newBadges;
  }

  bool _hasBadge(BadgeType badge) {
    return _badges.any((b) => b.badge == badge);
  }

  /// Load education modules
  void _loadEducationModules() {
    _modules.addAll([
      EducationModule(
        id: 'mod_local_gov',
        title: 'Understanding Local Government',
        description: 'Learn how your Metropolitan, Municipal, and District Assemblies work',
        category: 'Governance',
        content: [
          'Ghana\'s local government system consists of Metropolitan, Municipal, and District Assemblies (MMDAs).',
          'MMDAs are responsible for local planning, service delivery, and development.',
          'The District Chief Executive (DCE) is the political head of the district.',
          'Assembly members represent their electoral areas and make decisions on local issues.',
          'Citizens can participate in Assembly meetings and contribute to decision-making.',
        ],
        quiz: [
          QuizQuestion(
            id: 'q1',
            question: 'What does MMDA stand for?',
            options: [
              'Metropolitan, Municipal, and District Assemblies',
              'Ministry of Municipal Development Affairs',
              'Modern Municipal District Administration',
              'Metropolitan Management Development Agency',
            ],
            correctIndex: 0,
            explanation: 'MMDAs are the local government structures in Ghana.',
            category: 'Governance',
          ),
          QuizQuestion(
            id: 'q2',
            question: 'Who is the political head of a district?',
            options: [
              'Regional Minister',
              'District Chief Executive',
              'Assembly Member',
              'Traditional Chief',
            ],
            correctIndex: 1,
            explanation: 'The DCE is appointed by the President and approved by the Assembly.',
            category: 'Governance',
          ),
        ],
        points: 50,
        iconName: 'account_balance',
      ),
      EducationModule(
        id: 'mod_citizen_rights',
        title: 'Your Rights as a Citizen',
        description: 'Know your constitutional rights and how to exercise them',
        category: 'Rights',
        content: [
          'The 1992 Constitution of Ghana guarantees fundamental rights and freedoms.',
          'Every citizen has the right to vote and be voted for.',
          'Freedom of speech and expression is protected under Article 21.',
          'You have the right to access information from public institutions.',
          'The Commission on Human Rights and Administrative Justice (CHRAJ) protects citizen rights.',
        ],
        quiz: [
          QuizQuestion(
            id: 'q3',
            question: 'Which Article protects freedom of speech in Ghana?',
            options: ['Article 17', 'Article 21', 'Article 25', 'Article 30'],
            correctIndex: 1,
            explanation: 'Article 21 of the 1992 Constitution protects general fundamental freedoms.',
            category: 'Rights',
          ),
        ],
        points: 40,
        iconName: 'gavel',
      ),
      EducationModule(
        id: 'mod_reporting',
        title: 'Effective Issue Reporting',
        description: 'Tips for reporting civic issues that get results',
        category: 'Skills',
        content: [
          'Be specific about the location - use landmarks and GPS coordinates.',
          'Take clear photos that show the issue from multiple angles.',
          'Describe the impact on the community, not just the problem.',
          'Follow up on your reports to ensure action is taken.',
          'Engage with your community to build support for important issues.',
        ],
        quiz: [
          QuizQuestion(
            id: 'q4',
            question: 'What makes an effective issue report?',
            options: [
              'Just the problem description',
              'Specific location, photos, and community impact',
              'Anonymous complaints',
              'Only text, no images',
            ],
            correctIndex: 1,
            explanation: 'Detailed reports with evidence get faster responses.',
            category: 'Skills',
          ),
        ],
        points: 30,
        iconName: 'edit_note',
      ),
      EducationModule(
        id: 'mod_budgeting',
        title: 'Understanding Public Budgets',
        description: 'Learn how public funds are allocated and spent',
        category: 'Finance',
        content: [
          'District Assemblies receive funds from the District Assemblies Common Fund (DACF).',
          'Citizens can attend public budget hearings and provide input.',
          'The Auditor General audits public spending annually.',
          'Budget information should be publicly available for transparency.',
          'You can request information on how public funds are used.',
        ],
        quiz: [
          QuizQuestion(
            id: 'q5',
            question: 'What is DACF?',
            options: [
              'District Administrative Common Fee',
              'District Assemblies Common Fund',
              'Development Aid Central Fund',
              'Democratic Assembly Control Framework',
            ],
            correctIndex: 1,
            explanation: 'DACF is a constitutional provision for funding district assemblies.',
            category: 'Finance',
          ),
        ],
        points: 45,
        iconName: 'payments',
      ),
    ]);
  }

  /// Load active challenges
  void _loadActiveChallenges() {
    final now = DateTime.now();
    _activeChallenges.addAll([
      Challenge(
        id: 'ch_weekly_report',
        title: 'Weekly Reporter',
        description: 'Report 3 issues this week',
        targetCount: 3,
        points: 30,
        expiresAt: now.add(const Duration(days: 7)),
      ),
      Challenge(
        id: 'ch_community_voter',
        title: 'Community Voter',
        description: 'Vote on 5 issues today',
        targetCount: 5,
        points: 15,
        expiresAt: now.add(const Duration(days: 1)),
      ),
      Challenge(
        id: 'ch_first_photo',
        title: 'Photojournalist',
        description: 'Add photos to 2 issue reports',
        targetCount: 2,
        points: 20,
        expiresAt: now.add(const Duration(days: 3)),
      ),
    ]);
  }

  /// Get mock leaderboard
  List<LeaderboardEntry> getLeaderboard({int limit = 10}) {
    return List.generate(limit, (index) {
      return LeaderboardEntry(
        rank: '${index + 1}',
        userId: 'user_$index',
        displayName: _getLeaderboardName(index),
        points: (1000 - (index * 80)).clamp(100, 1000),
        issuesReported: (50 - (index * 4)).clamp(5, 50),
        badgeCount: (10 - index).clamp(1, 10),
      );
    });
  }

  String _getLeaderboardName(int index) {
    final names = [
      'Kwame A.',
      'Abena K.',
      'Kofi M.',
      'Ama D.',
      'Yaw B.',
      'Efua S.',
      'Kwesi O.',
      'Akua P.',
      'Kojo T.',
      'Adwoa N.',
    ];
    return names[index % names.length];
  }

  /// Complete a quiz and earn points
  Future<int> completeQuiz({
    required String moduleId,
    required int correctAnswers,
    required int totalQuestions,
  }) async {
    final scorePercentage = (correctAnswers / totalQuestions) * 100;
    final pointsEarned = (scorePercentage / 100 * 50).round();

    await addPoints(pointsEarned, reason: 'Quiz completion');

    // Award badge for first quiz
    if (!_hasBadge(BadgeType.quizCompleted)) {
      await awardBadge(BadgeType.quizCompleted);
    }

    return pointsEarned;
  }
}
