import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:cached_network_image/cached_network_image.dart';
import 'package:intl/intl.dart';
import 'package:share_plus/share_plus.dart';
import '../../../config/theme/app_colors.dart';
import '../../../config/constants/app_constants.dart';
import '../../../core/providers/auth_provider.dart';
import '../../../core/providers/issue_provider.dart';
import '../../../core/widgets/common_widgets.dart';
import '../../../models/comment_model.dart';
import '../../../models/agency_progress_model.dart';

/// Screen showing detailed information about an issue
class IssueDetailScreen extends StatefulWidget {
  final String issueId;

  const IssueDetailScreen({super.key, required this.issueId});

  @override
  State<IssueDetailScreen> createState() => _IssueDetailScreenState();
}

class _IssueDetailScreenState extends State<IssueDetailScreen> {
  final _commentController = TextEditingController();
  bool _hasUpvoted = false;

  @override
  void initState() {
    super.initState();
    // Defer loading to after the build phase to avoid setState during build
    WidgetsBinding.instance.addPostFrameCallback((_) {
      _loadIssueDetails();
    });
  }

  @override
  void dispose() {
    _commentController.dispose();
    super.dispose();
  }

  Future<void> _loadIssueDetails() async {
    final issueProvider = context.read<IssueProvider>();
    final authProvider = context.read<AuthProvider>();

    await issueProvider.getIssueDetails(widget.issueId);

    if (authProvider.user != null) {
      _hasUpvoted = await issueProvider.hasUpvoted(
        widget.issueId,
        authProvider.user!.id,
      );
      if (mounted) setState(() {});
    }
  }

  Future<void> _toggleUpvote() async {
    final authProvider = context.read<AuthProvider>();
    final issueProvider = context.read<IssueProvider>();

    if (authProvider.user == null) return;

    await issueProvider.upvoteIssue(widget.issueId, authProvider.user!.id);
    _hasUpvoted = !_hasUpvoted;
    await _loadIssueDetails();
  }

  Future<void> _addComment() async {
    if (_commentController.text.trim().isEmpty) return;

    final authProvider = context.read<AuthProvider>();
    final issueProvider = context.read<IssueProvider>();

    if (authProvider.user == null) return;

    final success = await issueProvider.addComment(
      issueId: widget.issueId,
      userId: authProvider.user!.id,
      userName: authProvider.user!.displayName,
      content: _commentController.text.trim(),
      userPhotoUrl: authProvider.user!.photoUrl,
      isOfficial: authProvider.user!.isOfficial,
    );

    if (success) {
      _commentController.clear();
      if (mounted) {
        FocusScope.of(context).unfocus();
      }
    }
  }

  void _shareIssue() {
    final issue = context.read<IssueProvider>().selectedIssue;
    if (issue == null) return;

    SharePlus.instance.share(
      ShareParams(
        text:
            'Check out this civic issue on CivicLens:\n\n'
            '${issue.title}\n\n'
            '${issue.description}\n\n'
            'Location: ${issue.address ?? "Unknown"}\n'
            'Status: ${issue.status}',
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Issue Details'),
        actions: [
          IconButton(icon: const Icon(Icons.share), onPressed: _shareIssue),
        ],
      ),
      body: Consumer<IssueProvider>(
        builder: (context, issueProvider, _) {
          if (issueProvider.isLoading) {
            return const LoadingIndicator(message: 'Loading issue details...');
          }

          final issue = issueProvider.selectedIssue;
          if (issue == null) {
            return const ErrorDisplay(
              message: 'Issue not found',
              icon: Icons.error_outline,
            );
          }

          return Column(
            children: [
              Expanded(
                child: SingleChildScrollView(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      // Images
                      if (issue.imageUrls.isNotEmpty)
                        SizedBox(
                          height: 250,
                          child: PageView.builder(
                            itemCount: issue.imageUrls.length,
                            itemBuilder: (context, index) {
                              return CachedNetworkImage(
                                imageUrl: issue.imageUrls[index],
                                fit: BoxFit.cover,
                                placeholder: (context, url) => const Center(
                                  child: CircularProgressIndicator(),
                                ),
                                errorWidget: (context, url, error) =>
                                    const Icon(Icons.error),
                              );
                            },
                          ),
                        ),

                      Padding(
                        padding: const EdgeInsets.all(16),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            // Category and Status
                            Row(
                              children: [
                                CategoryChip(category: issue.category),
                                const Spacer(),
                                StatusBadge(status: issue.status),
                              ],
                            ),
                            const SizedBox(height: 16),

                            // Title
                            Text(
                              issue.title,
                              style: Theme.of(context).textTheme.headlineSmall,
                            ),
                            const SizedBox(height: 16),

                            // Progress indicator
                            _StatusProgress(status: issue.status),
                            const SizedBox(height: 16),

                            // Description
                            Text(
                              issue.description,
                              style: Theme.of(context).textTheme.bodyLarge,
                            ),
                            const SizedBox(height: 24),

                            // Location
                            if (issue.address != null) ...[
                              Row(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  const Icon(
                                    Icons.location_on_outlined,
                                    size: 20,
                                    color: AppColors.textSecondary,
                                  ),
                                  const SizedBox(width: 8),
                                  Expanded(
                                    child: Text(
                                      issue.address!,
                                      style: Theme.of(
                                        context,
                                      ).textTheme.bodyMedium,
                                    ),
                                  ),
                                ],
                              ),
                              const SizedBox(height: 16),
                            ],

                            // Constituency and MP info
                            if (issue.constituency != null) ...[
                              Container(
                                padding: const EdgeInsets.all(12),
                                decoration: BoxDecoration(
                                  color: AppColors.primary.withValues(
                                    alpha: 0.1,
                                  ),
                                  borderRadius: BorderRadius.circular(8),
                                  border: Border.all(
                                    color: AppColors.primary.withValues(
                                      alpha: 0.3,
                                    ),
                                  ),
                                ),
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Row(
                                      children: [
                                        const Icon(
                                          Icons.how_to_vote_outlined,
                                          size: 20,
                                          color: AppColors.primary,
                                        ),
                                        const SizedBox(width: 8),
                                        Text(
                                          'Constituency',
                                          style: Theme.of(context)
                                              .textTheme
                                              .titleSmall
                                              ?.copyWith(
                                                color: AppColors.primary,
                                                fontWeight: FontWeight.w600,
                                              ),
                                        ),
                                      ],
                                    ),
                                    const SizedBox(height: 8),
                                    Text(
                                      issue.constituency!,
                                      style: Theme.of(context)
                                          .textTheme
                                          .bodyLarge
                                          ?.copyWith(
                                            fontWeight: FontWeight.w500,
                                          ),
                                    ),
                                    if (issue.region != null) ...[
                                      const SizedBox(height: 4),
                                      Text(
                                        issue.region!,
                                        style: Theme.of(
                                          context,
                                        ).textTheme.bodySmall,
                                      ),
                                    ],
                                    if (issue.mp != null &&
                                        issue.mp!.isNotEmpty) ...[
                                      const Divider(height: 16),
                                      Row(
                                        children: [
                                          const Icon(
                                            Icons.person_outline,
                                            size: 18,
                                            color: AppColors.textSecondary,
                                          ),
                                          const SizedBox(width: 8),
                                          Expanded(
                                            child: Column(
                                              crossAxisAlignment:
                                                  CrossAxisAlignment.start,
                                              children: [
                                                Text(
                                                  'Member of Parliament',
                                                  style: Theme.of(context)
                                                      .textTheme
                                                      .bodySmall
                                                      ?.copyWith(
                                                        color: AppColors
                                                            .textSecondary,
                                                      ),
                                                ),
                                                Text(
                                                  issue.mp!,
                                                  style: Theme.of(context)
                                                      .textTheme
                                                      .bodyMedium
                                                      ?.copyWith(
                                                        fontWeight:
                                                            FontWeight.w500,
                                                      ),
                                                ),
                                              ],
                                            ),
                                          ),
                                        ],
                                      ),
                                    ],
                                    if (issue.localGovernmentOffice != null &&
                                        issue
                                            .localGovernmentOffice!
                                            .isNotEmpty) ...[
                                      const Divider(height: 16),
                                      Row(
                                        children: [
                                          const Icon(
                                            Icons.location_city_outlined,
                                            size: 18,
                                            color: AppColors.textSecondary,
                                          ),
                                          const SizedBox(width: 8),
                                          Expanded(
                                            child: Column(
                                              crossAxisAlignment:
                                                  CrossAxisAlignment.start,
                                              children: [
                                                Text(
                                                  'DCE/MCE Office',
                                                  style: Theme.of(context)
                                                      .textTheme
                                                      .bodySmall
                                                      ?.copyWith(
                                                        color: AppColors
                                                            .textSecondary,
                                                      ),
                                                ),
                                                Text(
                                                  issue.localGovernmentOffice!,
                                                  style: Theme.of(context)
                                                      .textTheme
                                                      .bodyMedium
                                                      ?.copyWith(
                                                        fontWeight:
                                                            FontWeight.w500,
                                                      ),
                                                ),
                                              ],
                                            ),
                                          ),
                                        ],
                                      ),
                                    ],
                                    // Regional Minister
                                    if (issue.region != null &&
                                        AppConstants.getRegionalMinister(
                                              issue.region,
                                            ) !=
                                            null) ...[
                                      const Divider(height: 16),
                                      Row(
                                        children: [
                                          const Icon(
                                            Icons.account_balance_outlined,
                                            size: 18,
                                            color: AppColors.textSecondary,
                                          ),
                                          const SizedBox(width: 8),
                                          Expanded(
                                            child: Column(
                                              crossAxisAlignment:
                                                  CrossAxisAlignment.start,
                                              children: [
                                                Text(
                                                  'Regional Minister',
                                                  style: Theme.of(context)
                                                      .textTheme
                                                      .bodySmall
                                                      ?.copyWith(
                                                        color: AppColors
                                                            .textSecondary,
                                                      ),
                                                ),
                                                Text(
                                                  AppConstants.getRegionalMinister(
                                                    issue.region,
                                                  )!['name']!,
                                                  style: Theme.of(context)
                                                      .textTheme
                                                      .bodyMedium
                                                      ?.copyWith(
                                                        fontWeight:
                                                            FontWeight.w500,
                                                      ),
                                                ),
                                                Text(
                                                  AppConstants.getRegionalMinister(
                                                    issue.region,
                                                  )!['title']!,
                                                  style: Theme.of(context)
                                                      .textTheme
                                                      .bodySmall
                                                      ?.copyWith(
                                                        color: AppColors
                                                            .textSecondary,
                                                        fontSize: 11,
                                                      ),
                                                ),
                                              ],
                                            ),
                                          ),
                                        ],
                                      ),
                                    ],
                                  ],
                                ),
                              ),
                              const SizedBox(height: 16),
                            ],

                            // Reporter and date info
                            Container(
                              padding: const EdgeInsets.all(12),
                              decoration: BoxDecoration(
                                color: AppColors.inputBackground,
                                borderRadius: BorderRadius.circular(8),
                              ),
                              child: Row(
                                children: [
                                  UserAvatar(
                                    name: issue.displayReporterName,
                                    radius: 20,
                                  ),
                                  const SizedBox(width: 12),
                                  Expanded(
                                    child: Column(
                                      crossAxisAlignment:
                                          CrossAxisAlignment.start,
                                      children: [
                                        Text(
                                          'Reported by ${issue.displayReporterName}',
                                          style: Theme.of(
                                            context,
                                          ).textTheme.titleSmall,
                                        ),
                                        Text(
                                          DateFormat(
                                            'MMM d, yyyy • h:mm a',
                                          ).format(issue.createdAt),
                                          style: Theme.of(
                                            context,
                                          ).textTheme.bodySmall,
                                        ),
                                      ],
                                    ),
                                  ),
                                ],
                              ),
                            ),
                            const SizedBox(height: 16),

                            // Action buttons
                            Row(
                              children: [
                                Expanded(
                                  child: OutlinedButton.icon(
                                    onPressed: _toggleUpvote,
                                    icon: Icon(
                                      _hasUpvoted
                                          ? Icons.thumb_up
                                          : Icons.thumb_up_outlined,
                                      color: _hasUpvoted
                                          ? AppColors.primary
                                          : null,
                                    ),
                                    label: Text(
                                      '${issue.upvotes} Upvotes',
                                      style: TextStyle(
                                        color: _hasUpvoted
                                            ? AppColors.primary
                                            : null,
                                      ),
                                    ),
                                  ),
                                ),
                                const SizedBox(width: 12),
                                Expanded(
                                  child: OutlinedButton.icon(
                                    onPressed: () {
                                      // Scroll to comments
                                    },
                                    icon: const Icon(Icons.comment_outlined),
                                    label: Text(
                                      '${issue.commentCount} Comments',
                                    ),
                                  ),
                                ),
                              ],
                            ),
                            const SizedBox(height: 24),

                            // Resolution notes
                            if (issue.resolutionNotes != null &&
                                issue.status == 'resolved') ...[
                              Container(
                                padding: const EdgeInsets.all(16),
                                decoration: BoxDecoration(
                                  color: AppColors.success.withValues(
                                    alpha: 0.1,
                                  ),
                                  borderRadius: BorderRadius.circular(8),
                                  border: Border.all(
                                    color: AppColors.success.withValues(
                                      alpha: 0.3,
                                    ),
                                  ),
                                ),
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Row(
                                      children: [
                                        const Icon(
                                          Icons.check_circle,
                                          color: AppColors.success,
                                        ),
                                        const SizedBox(width: 8),
                                        Text(
                                          'Resolution Notes',
                                          style: Theme.of(context)
                                              .textTheme
                                              .titleMedium
                                              ?.copyWith(
                                                color: AppColors.success,
                                              ),
                                        ),
                                      ],
                                    ),
                                    const SizedBox(height: 8),
                                    Text(issue.resolutionNotes!),
                                  ],
                                ),
                              ),
                              const SizedBox(height: 24),
                            ],

                            // Agency Progress Updates section
                            if (issue.agencyProgressUpdates.isNotEmpty) ...[
                              Text(
                                'Agency Progress Updates',
                                style: Theme.of(context).textTheme.titleLarge,
                              ),
                              const SizedBox(height: 16),
                              _AgencyProgressList(
                                updates: issue.agencyProgressUpdates,
                              ),
                              const SizedBox(height: 24),
                            ],

                            // Comments section
                            Text(
                              'Comments',
                              style: Theme.of(context).textTheme.titleLarge,
                            ),
                            const SizedBox(height: 16),
                            _CommentsList(comments: issueProvider.comments),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
              ),

              // Comment input
              Container(
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  color: Colors.white,
                  boxShadow: [
                    BoxShadow(
                      color: Colors.black.withValues(alpha: 0.1),
                      blurRadius: 10,
                      offset: const Offset(0, -5),
                    ),
                  ],
                ),
                child: Row(
                  children: [
                    Expanded(
                      child: TextField(
                        controller: _commentController,
                        decoration: InputDecoration(
                          hintText: 'Add a comment...',
                          border: OutlineInputBorder(
                            borderRadius: BorderRadius.circular(24),
                          ),
                          contentPadding: const EdgeInsets.symmetric(
                            horizontal: 16,
                            vertical: 8,
                          ),
                        ),
                        maxLines: null,
                      ),
                    ),
                    const SizedBox(width: 8),
                    IconButton.filled(
                      onPressed: _addComment,
                      icon: const Icon(Icons.send),
                    ),
                  ],
                ),
              ),
            ],
          );
        },
      ),
    );
  }
}

class _StatusProgress extends StatelessWidget {
  final String status;

  const _StatusProgress({required this.status});

  @override
  Widget build(BuildContext context) {
    final statuses = ['submitted', 'acknowledged', 'in_progress', 'resolved'];
    final currentIndex = statuses.indexOf(status.toLowerCase());

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          children: List.generate(statuses.length * 2 - 1, (index) {
            if (index.isOdd) {
              // Connector line
              final stepIndex = index ~/ 2;
              final isCompleted = stepIndex < currentIndex;
              return Expanded(
                child: Container(
                  height: 3,
                  color: isCompleted
                      ? AppColors.success
                      : AppColors.inputBorder,
                ),
              );
            }
            // Status dot
            final stepIndex = index ~/ 2;
            final isCompleted = stepIndex <= currentIndex;
            final isCurrent = stepIndex == currentIndex;

            return Container(
              width: 24,
              height: 24,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                color: isCompleted ? AppColors.success : AppColors.inputBorder,
                border: isCurrent
                    ? Border.all(color: AppColors.success, width: 3)
                    : null,
              ),
              child: isCompleted && !isCurrent
                  ? const Icon(Icons.check, size: 14, color: Colors.white)
                  : null,
            );
          }),
        ),
        const SizedBox(height: 8),
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            const Text('Submitted', style: TextStyle(fontSize: 10)),
            const Text('Acknowledged', style: TextStyle(fontSize: 10)),
            const Text('In Progress', style: TextStyle(fontSize: 10)),
            const Text('Resolved', style: TextStyle(fontSize: 10)),
          ],
        ),
      ],
    );
  }
}

class _CommentsList extends StatelessWidget {
  final List<CommentModel> comments;

  const _CommentsList({required this.comments});

  @override
  Widget build(BuildContext context) {
    if (comments.isEmpty) {
      return const Padding(
        padding: EdgeInsets.all(24),
        child: Center(
          child: Text(
            'No comments yet. Be the first to comment!',
            style: TextStyle(color: AppColors.textSecondary),
          ),
        ),
      );
    }

    return ListView.builder(
      shrinkWrap: true,
      physics: const NeverScrollableScrollPhysics(),
      itemCount: comments.length,
      itemBuilder: (context, index) {
        final comment = comments[index];
        return Container(
          margin: const EdgeInsets.only(bottom: 12),
          padding: const EdgeInsets.all(12),
          decoration: BoxDecoration(
            color: comment.isOfficial
                ? AppColors.primaryLight.withValues(alpha: 0.1)
                : AppColors.inputBackground,
            borderRadius: BorderRadius.circular(8),
            border: comment.isOfficial
                ? Border.all(color: AppColors.primary.withValues(alpha: 0.3))
                : null,
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  UserAvatar(
                    name: comment.userName,
                    photoUrl: comment.userPhotoUrl,
                    radius: 16,
                    showBadge: true,
                    isOfficial: comment.isOfficial,
                  ),
                  const SizedBox(width: 8),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          children: [
                            Text(
                              comment.userName,
                              style: const TextStyle(
                                fontWeight: FontWeight.w600,
                              ),
                            ),
                            if (comment.isOfficial) ...[
                              const SizedBox(width: 4),
                              Container(
                                padding: const EdgeInsets.symmetric(
                                  horizontal: 6,
                                  vertical: 2,
                                ),
                                decoration: BoxDecoration(
                                  color: AppColors.primary,
                                  borderRadius: BorderRadius.circular(4),
                                ),
                                child: const Text(
                                  'OFFICIAL',
                                  style: TextStyle(
                                    color: Colors.white,
                                    fontSize: 8,
                                    fontWeight: FontWeight.bold,
                                  ),
                                ),
                              ),
                            ],
                          ],
                        ),
                        Text(
                          _formatTime(comment.createdAt),
                          style: Theme.of(context).textTheme.bodySmall,
                        ),
                      ],
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 8),
              Text(comment.content),
            ],
          ),
        );
      },
    );
  }

  String _formatTime(DateTime date) {
    final now = DateTime.now();
    final difference = now.difference(date);

    if (difference.inDays == 0) {
      if (difference.inHours == 0) {
        return '${difference.inMinutes}m ago';
      }
      return '${difference.inHours}h ago';
    } else if (difference.inDays < 7) {
      return '${difference.inDays}d ago';
    }
    return DateFormat('MMM d').format(date);
  }
}

/// Widget displaying agency progress updates for an issue
class _AgencyProgressList extends StatelessWidget {
  final List<AgencyProgressUpdate> updates;

  const _AgencyProgressList({required this.updates});

  @override
  Widget build(BuildContext context) {
    return ListView.builder(
      shrinkWrap: true,
      physics: const NeverScrollableScrollPhysics(),
      itemCount: updates.length,
      itemBuilder: (context, index) {
        final update = updates[index];
        return _AgencyProgressCard(update: update);
      },
    );
  }
}

/// Individual agency progress update card
class _AgencyProgressCard extends StatelessWidget {
  final AgencyProgressUpdate update;

  const _AgencyProgressCard({required this.update});

  Color _getStatusColor() {
    switch (update.status) {
      case 'received':
        return const Color(0xFF2196F3); // Blue
      case 'reviewing':
        return const Color(0xFFFF9800); // Orange
      case 'in_progress':
        return const Color(0xFFFFC107); // Amber
      case 'completed':
        return const Color(0xFF4CAF50); // Green
      case 'on_hold':
        return const Color(0xFFF44336); // Red
      default:
        return const Color(0xFF9E9E9E); // Grey
    }
  }

  @override
  Widget build(BuildContext context) {
    final statusColor = _getStatusColor();

    return Container(
      margin: const EdgeInsets.only(bottom: 12),
      decoration: BoxDecoration(
        border: Border.all(
          color: statusColor.withValues(alpha: 0.3),
          width: 1.5,
        ),
        borderRadius: BorderRadius.circular(8),
        color: statusColor.withValues(alpha: 0.05),
      ),
      child: Column(
        children: [
          // Header with agency name and status
          Container(
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(
              color: statusColor.withValues(alpha: 0.1),
              borderRadius: const BorderRadius.only(
                topLeft: Radius.circular(6),
                topRight: Radius.circular(6),
              ),
            ),
            child: Row(
              children: [
                Container(
                  width: 8,
                  height: 8,
                  decoration: BoxDecoration(
                    color: statusColor,
                    shape: BoxShape.circle,
                  ),
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        update.agencyName,
                        style: Theme.of(context)
                            .textTheme
                            .titleSmall
                            ?.copyWith(fontWeight: FontWeight.w600),
                      ),
                      Text(
                        update.statusLabel,
                        style: TextStyle(
                          fontSize: 12,
                          color: statusColor,
                          fontWeight: FontWeight.w500,
                        ),
                      ),
                    ],
                  ),
                ),
                if (update.estimatedCompletionPercentage != null &&
                    update.estimatedCompletionPercentage! > 0)
                  Text(
                    '${(update.estimatedCompletionPercentage! * 100).toStringAsFixed(0)}%',
                    style: TextStyle(
                      fontSize: 14,
                      fontWeight: FontWeight.w600,
                      color: statusColor,
                    ),
                  ),
              ],
            ),
          ),
          // Body with message and details
          Padding(
            padding: const EdgeInsets.all(12),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Message
                Text(
                  update.message,
                  style: Theme.of(context).textTheme.bodyMedium,
                ),
                const SizedBox(height: 8),
                // Progress bar if estimated completion percentage exists
                if (update.estimatedCompletionPercentage != null &&
                    update.estimatedCompletionPercentage! > 0) ...[
                  ClipRRect(
                    borderRadius: BorderRadius.circular(4),
                    child: LinearProgressIndicator(
                      value: update.estimatedCompletionPercentage!,
                      minHeight: 6,
                      backgroundColor: statusColor.withValues(alpha: 0.2),
                      valueColor:
                          AlwaysStoppedAnimation<Color>(statusColor),
                    ),
                  ),
                  const SizedBox(height: 8),
                ],
                // Contact information
                if (update.contactPerson != null ||
                    update.contactPhone != null ||
                    update.contactEmail != null) ...[
                  Container(
                    padding: const EdgeInsets.all(8),
                    decoration: BoxDecoration(
                      color: AppColors.background,
                      borderRadius: BorderRadius.circular(6),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        if (update.contactPerson != null)
                          Padding(
                            padding: const EdgeInsets.only(bottom: 4),
                            child: Row(
                              children: [
                                const Icon(Icons.person, size: 14),
                                const SizedBox(width: 8),
                                Text(
                                  update.contactPerson!,
                                  style:
                                      Theme.of(context).textTheme.bodySmall,
                                ),
                              ],
                            ),
                          ),
                        if (update.contactPhone != null)
                          Padding(
                            padding: const EdgeInsets.only(bottom: 4),
                            child: Row(
                              children: [
                                const Icon(Icons.phone, size: 14),
                                const SizedBox(width: 8),
                                Text(
                                  update.contactPhone!,
                                  style:
                                      Theme.of(context).textTheme.bodySmall,
                                ),
                              ],
                            ),
                          ),
                        if (update.contactEmail != null)
                          Row(
                            children: [
                              const Icon(Icons.email, size: 14),
                              const SizedBox(width: 8),
                              Expanded(
                                child: Text(
                                  update.contactEmail!,
                                  style:
                                      Theme.of(context).textTheme.bodySmall,
                                  overflow: TextOverflow.ellipsis,
                                ),
                              ),
                            ],
                          ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 8),
                ],
                // Estimated completion date
                if (update.estimatedCompletionDate != null) ...[
                  Row(
                    children: [
                      const Icon(Icons.calendar_today,
                          size: 14, color: AppColors.textSecondary),
                      const SizedBox(width: 8),
                      Text(
                        'Est. Completion: ${update.estimatedCompletionDate}',
                        style: Theme.of(context)
                            .textTheme
                            .bodySmall
                            ?.copyWith(color: AppColors.textSecondary),
                      ),
                    ],
                  ),
                  const SizedBox(height: 8),
                ],
                // Timestamp
                Text(
                  'Updated ${DateFormat('MMM d, yyyy • h:mm a').format(update.timestamp)}',
                  style: Theme.of(context)
                      .textTheme
                      .bodySmall
                      ?.copyWith(
                        color: AppColors.textSecondary,
                        fontSize: 11,
                      ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
