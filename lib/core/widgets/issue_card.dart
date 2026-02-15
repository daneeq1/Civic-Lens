import 'package:flutter/material.dart';
import 'package:cached_network_image/cached_network_image.dart';
import 'package:intl/intl.dart';
import '../../config/theme/app_colors.dart';
import '../../config/routes/app_routes.dart';
import '../../models/issue_model.dart';
import 'common_widgets.dart';

/// Card widget for displaying issue in a list
class IssueCard extends StatelessWidget {
  final IssueModel issue;
  final VoidCallback? onTap;
  final VoidCallback? onUpvote;
  final bool hasUpvoted;
  final bool showLocation;

  const IssueCard({
    super.key,
    required this.issue,
    this.onTap,
    this.onUpvote,
    this.hasUpvoted = false,
    this.showLocation = true,
  });

  @override
  Widget build(BuildContext context) {
    return Card(
      margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
      child: InkWell(
        onTap: onTap ?? () {
          Navigator.pushNamed(
            context,
            Routes.issueDetail,
            arguments: issue.id,
          );
        },
        borderRadius: BorderRadius.circular(12),
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Header row with category and status
              Row(
                children: [
                  CategoryChip(category: issue.category),
                  const Spacer(),
                  StatusBadge(status: issue.status),
                ],
              ),
              const SizedBox(height: 12),

              // Title
              Text(
                issue.title,
                style: Theme.of(context).textTheme.titleLarge,
                maxLines: 2,
                overflow: TextOverflow.ellipsis,
              ),
              const SizedBox(height: 8),

              // Description
              Text(
                issue.description,
                style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                  color: AppColors.textSecondary,
                ),
                maxLines: 2,
                overflow: TextOverflow.ellipsis,
              ),

              // Image preview
              if (issue.imageUrls.isNotEmpty) ...[
                const SizedBox(height: 12),
                SizedBox(
                  height: 100,
                  child: ListView.builder(
                    scrollDirection: Axis.horizontal,
                    itemCount: issue.imageUrls.length > 3 
                        ? 3 
                        : issue.imageUrls.length,
                    itemBuilder: (context, index) {
                      final isLast = index == 2 && issue.imageUrls.length > 3;
                      return Container(
                        width: 100,
                        height: 100,
                        margin: const EdgeInsets.only(right: 8),
                        decoration: BoxDecoration(
                          borderRadius: BorderRadius.circular(8),
                          color: AppColors.inputBackground,
                        ),
                        child: ClipRRect(
                          borderRadius: BorderRadius.circular(8),
                          child: Stack(
                            fit: StackFit.expand,
                            children: [
                              CachedNetworkImage(
                                imageUrl: issue.imageUrls[index],
                                fit: BoxFit.cover,
                                placeholder: (context, url) => const Center(
                                  child: CircularProgressIndicator(strokeWidth: 2),
                                ),
                                errorWidget: (context, url, error) =>
                                    const Icon(Icons.error),
                              ),
                              if (isLast)
                                Container(
                                  color: Colors.black54,
                                  child: Center(
                                    child: Text(
                                      '+${issue.imageUrls.length - 3}',
                                      style: const TextStyle(
                                        color: Colors.white,
                                        fontWeight: FontWeight.bold,
                                        fontSize: 18,
                                      ),
                                    ),
                                  ),
                                ),
                            ],
                          ),
                        ),
                      );
                    },
                  ),
                ),
              ],

              const SizedBox(height: 12),

              // Location
              if (showLocation && issue.address != null) ...[
                Row(
                  children: [
                    const Icon(
                      Icons.location_on_outlined,
                      size: 16,
                      color: AppColors.textSecondary,
                    ),
                    const SizedBox(width: 4),
                    Expanded(
                      child: Text(
                        issue.address!,
                        style: Theme.of(context).textTheme.bodySmall,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 8),
              ],

              // Footer with stats and reporter
              Row(
                children: [
                  // Reporter
                  UserAvatar(
                    name: issue.displayReporterName,
                    radius: 12,
                  ),
                  const SizedBox(width: 8),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          issue.displayReporterName,
                          style: Theme.of(context).textTheme.bodySmall?.copyWith(
                            fontWeight: FontWeight.w500,
                          ),
                        ),
                        Text(
                          _formatDate(issue.createdAt),
                          style: Theme.of(context).textTheme.bodySmall?.copyWith(
                            color: AppColors.textHint,
                            fontSize: 11,
                          ),
                        ),
                      ],
                    ),
                  ),

                  // Actions
                  Row(
                    children: [
                      // Upvotes
                      _ActionButton(
                        icon: hasUpvoted 
                            ? Icons.thumb_up 
                            : Icons.thumb_up_outlined,
                        label: issue.upvotes.toString(),
                        color: hasUpvoted ? AppColors.primary : null,
                        onTap: onUpvote,
                      ),
                      const SizedBox(width: 16),
                      // Comments
                      _ActionButton(
                        icon: Icons.comment_outlined,
                        label: issue.commentCount.toString(),
                      ),
                    ],
                  ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }

  String _formatDate(DateTime date) {
    final now = DateTime.now();
    final difference = now.difference(date);

    if (difference.inDays == 0) {
      if (difference.inHours == 0) {
        return '${difference.inMinutes} min ago';
      }
      return '${difference.inHours}h ago';
    } else if (difference.inDays < 7) {
      return '${difference.inDays}d ago';
    }
    return DateFormat('MMM d').format(date);
  }
}

class _ActionButton extends StatelessWidget {
  final IconData icon;
  final String label;
  final Color? color;
  final VoidCallback? onTap;

  const _ActionButton({
    required this.icon,
    required this.label,
    this.color,
    this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(4),
      child: Padding(
        padding: const EdgeInsets.all(4),
        child: Row(
          children: [
            Icon(
              icon,
              size: 18,
              color: color ?? AppColors.textSecondary,
            ),
            const SizedBox(width: 4),
            Text(
              label,
              style: TextStyle(
                fontSize: 13,
                color: color ?? AppColors.textSecondary,
                fontWeight: FontWeight.w500,
              ),
            ),
          ],
        ),
      ),
    );
  }
}

/// Compact issue list item
class IssueListItem extends StatelessWidget {
  final IssueModel issue;
  final VoidCallback? onTap;

  const IssueListItem({
    super.key,
    required this.issue,
    this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return ListTile(
      onTap: onTap ?? () {
        Navigator.pushNamed(
          context,
          Routes.issueDetail,
          arguments: issue.id,
        );
      },
      leading: Container(
        width: 48,
        height: 48,
        decoration: BoxDecoration(
          color: AppColors.getCategoryColor(issue.category).withValues(alpha: 0.15),
          borderRadius: BorderRadius.circular(8),
        ),
        child: Icon(
          _getCategoryIcon(issue.category),
          color: AppColors.getCategoryColor(issue.category),
        ),
      ),
      title: Text(
        issue.title,
        maxLines: 1,
        overflow: TextOverflow.ellipsis,
      ),
      subtitle: Row(
        children: [
          StatusBadge(status: issue.status, showIcon: false),
          const SizedBox(width: 8),
          Text(
            '${issue.upvotes} votes',
            style: Theme.of(context).textTheme.bodySmall,
          ),
        ],
      ),
      trailing: const Icon(Icons.chevron_right),
    );
  }

  IconData _getCategoryIcon(String category) {
    switch (category.toLowerCase()) {
      case 'roads':
        return Icons.add_road;
      case 'sanitation':
        return Icons.delete_outline;
      case 'utilities':
        return Icons.electrical_services;
      case 'safety':
        return Icons.security;
      default:
        return Icons.more_horiz;
    }
  }
}
