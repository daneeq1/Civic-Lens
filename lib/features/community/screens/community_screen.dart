import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../../config/theme/app_colors.dart';
import '../../../config/routes/app_routes.dart';
import '../../../core/providers/auth_provider.dart';
import '../../../core/providers/issue_provider.dart';
import '../../../core/widgets/widgets.dart';

/// Community engagement screen with trending issues and activity
class CommunityScreen extends StatefulWidget {
  const CommunityScreen({super.key});

  @override
  State<CommunityScreen> createState() => _CommunityScreenState();
}

class _CommunityScreenState extends State<CommunityScreen>
    with SingleTickerProviderStateMixin {
  late TabController _tabController;

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 2, vsync: this);
    _loadData();
  }

  @override
  void dispose() {
    _tabController.dispose();
    super.dispose();
  }

  void _loadData() {
    context.read<IssueProvider>().loadTrendingIssues();
    context.read<IssueProvider>().loadIssues();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Community'),
        bottom: TabBar(
          controller: _tabController,
          tabs: const [
            Tab(
              icon: Icon(Icons.trending_up),
              text: 'Trending',
            ),
            Tab(
              icon: Icon(Icons.new_releases_outlined),
              text: 'Recent',
            ),
          ],
        ),
      ),
      body: TabBarView(
        controller: _tabController,
        children: [
          _TrendingTab(),
          _RecentTab(),
        ],
      ),
    );
  }
}

class _TrendingTab extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return Consumer2<IssueProvider, AuthProvider>(
      builder: (context, issueProvider, authProvider, _) {
        if (issueProvider.isLoading) {
          return const LoadingIndicator(message: 'Loading trending issues...');
        }

        final issues = issueProvider.trendingIssues;

        if (issues.isEmpty) {
          return const EmptyState(
            title: 'No Trending Issues',
            message: 'Issues with the most community support will appear here.',
            icon: Icons.trending_up,
          );
        }

        return RefreshIndicator(
          onRefresh: () async {
            issueProvider.loadTrendingIssues();
          },
          child: ListView.builder(
            padding: const EdgeInsets.only(top: 8, bottom: 80),
            itemCount: issues.length + 1,
            itemBuilder: (context, index) {
              if (index == 0) {
                return _TrendingHeader(count: issues.length);
              }
              final issue = issues[index - 1];
              return _TrendingIssueCard(
                issue: issue,
                rank: index,
                userId: authProvider.user?.id,
              );
            },
          ),
        );
      },
    );
  }
}

class _TrendingHeader extends StatelessWidget {
  final int count;

  const _TrendingHeader({required this.count});

  @override
  Widget build(BuildContext context) {
    return Container(
      margin: const EdgeInsets.all(16),
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        gradient: LinearGradient(
          colors: [
            AppColors.accent.withValues(alpha: 0.8),
            AppColors.accent,
          ],
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
        ),
        borderRadius: BorderRadius.circular(12),
      ),
      child: Row(
        children: [
          Container(
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(
              color: Colors.white.withValues(alpha: 0.2),
              borderRadius: BorderRadius.circular(8),
            ),
            child: const Icon(
              Icons.trending_up,
              color: Colors.white,
              size: 28,
            ),
          ),
          const SizedBox(width: 16),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text(
                  'Trending Issues',
                  style: TextStyle(
                    color: Colors.white,
                    fontSize: 18,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                Text(
                  '$count issues need attention',
                  style: const TextStyle(
                    color: Colors.white70,
                    fontSize: 14,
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

class _TrendingIssueCard extends StatelessWidget {
  final dynamic issue;
  final int rank;
  final String? userId;

  const _TrendingIssueCard({
    required this.issue,
    required this.rank,
    this.userId,
  });

  @override
  Widget build(BuildContext context) {
    return Card(
      margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
      child: InkWell(
        onTap: () {
          Navigator.pushNamed(
            context,
            Routes.issueDetail,
            arguments: issue.id,
          );
        },
        borderRadius: BorderRadius.circular(12),
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Row(
            children: [
              Container(
                width: 40,
                height: 40,
                decoration: BoxDecoration(
                  color: _getRankColor(rank),
                  borderRadius: BorderRadius.circular(8),
                ),
                child: Center(
                  child: Text(
                    '#$rank',
                    style: const TextStyle(
                      color: Colors.white,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ),
              ),
              const SizedBox(width: 16),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        CategoryChip(category: issue.category),
                        const Spacer(),
                        StatusBadge(status: issue.status, showIcon: false),
                      ],
                    ),
                    const SizedBox(height: 8),
                    Text(
                      issue.title,
                      style: Theme.of(context).textTheme.titleMedium,
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                    ),
                    const SizedBox(height: 8),
                    Row(
                      children: [
                        const Icon(
                          Icons.thumb_up,
                          size: 16,
                          color: AppColors.primary,
                        ),
                        const SizedBox(width: 4),
                        Text(
                          '${issue.upvotes} upvotes',
                          style: TextStyle(
                            color: AppColors.primary,
                            fontWeight: FontWeight.w500,
                          ),
                        ),
                        const SizedBox(width: 16),
                        const Icon(
                          Icons.comment,
                          size: 16,
                          color: AppColors.textSecondary,
                        ),
                        const SizedBox(width: 4),
                        Text(
                          '${issue.commentCount} comments',
                          style: Theme.of(context).textTheme.bodySmall,
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Color _getRankColor(int rank) {
    switch (rank) {
      case 1:
        return const Color(0xFFFFD700);
      case 2:
        return const Color(0xFFC0C0C0);
      case 3:
        return const Color(0xFFCD7F32);
      default:
        return AppColors.primary;
    }
  }
}

class _RecentTab extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return Consumer2<IssueProvider, AuthProvider>(
      builder: (context, issueProvider, authProvider, _) {
        if (issueProvider.isLoading) {
          return const LoadingIndicator(message: 'Loading recent issues...');
        }

        final issues = issueProvider.issues;

        if (issues.isEmpty) {
          return EmptyState(
            title: 'No Recent Issues',
            message: 'Be the first to report an issue in your community!',
            icon: Icons.new_releases_outlined,
            action: ElevatedButton.icon(
              onPressed: () => Navigator.pushNamed(context, Routes.reportIssue),
              icon: const Icon(Icons.add),
              label: const Text('Report Issue'),
            ),
          );
        }

        return RefreshIndicator(
          onRefresh: () async {
            issueProvider.loadIssues();
          },
          child: ListView.builder(
            padding: const EdgeInsets.only(top: 8, bottom: 80),
            itemCount: issues.length,
            itemBuilder: (context, index) {
              final issue = issues[index];
              return FutureBuilder<bool>(
                future: authProvider.user != null
                    ? issueProvider.hasUpvoted(issue.id, authProvider.user!.id)
                    : Future.value(false),
                builder: (context, snapshot) {
                  return IssueCard(
                    issue: issue,
                    hasUpvoted: snapshot.data ?? false,
                    onUpvote: authProvider.user != null
                        ? () => issueProvider.upvoteIssue(
                              issue.id,
                              authProvider.user!.id,
                            )
                        : null,
                  );
                },
              );
            },
          ),
        );
      },
    );
  }
}
