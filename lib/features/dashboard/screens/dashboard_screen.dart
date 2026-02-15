import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../../config/theme/app_colors.dart';
import '../../../config/routes/app_routes.dart';
import '../../../config/constants/app_constants.dart';
import '../../../core/providers/auth_provider.dart';
import '../../../core/providers/issue_provider.dart';
import '../../../core/widgets/widgets.dart';

/// Main dashboard screen with transparency features
class DashboardScreen extends StatefulWidget {
  const DashboardScreen({super.key});

  @override
  State<DashboardScreen> createState() => _DashboardScreenState();
}

class _DashboardScreenState extends State<DashboardScreen> {
  @override
  void initState() {
    super.initState();
    // Defer loading to after the build phase to avoid setState during build
    WidgetsBinding.instance.addPostFrameCallback((_) {
      _loadData();
    });
  }

  void _loadData() {
    final issueProvider = context.read<IssueProvider>();
    issueProvider.loadIssues();
    issueProvider.loadTrendingIssues();
  }

  @override
  Widget build(BuildContext context) {
    final user = context.watch<AuthProvider>().user;

    return Scaffold(
      appBar: AppBar(
        title: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text('CivicLens'),
            if (user != null)
              Text(
                'Welcome, ${user.displayName.split(' ').first}',
                style: const TextStyle(
                  fontSize: 12,
                  fontWeight: FontWeight.normal,
                ),
              ),
          ],
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.notifications_outlined),
            onPressed: () {
              // TODO: Navigate to notifications
            },
          ),
          IconButton(
            icon: const Icon(Icons.search),
            onPressed: () {
              // TODO: Open search
            },
          ),
        ],
      ),
      body: RefreshIndicator(
        onRefresh: () async => _loadData(),
        child: SingleChildScrollView(
          physics: const AlwaysScrollableScrollPhysics(),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Stats Overview Card
              _StatsOverviewCard(),

              // Quick Actions
              _QuickActionsSection(),

              // Filter chips
              _FilterSection(),

              // Issues list
              _IssuesList(),
            ],
          ),
        ),
      ),
    );
  }
}

class _StatsOverviewCard extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return Container(
      margin: const EdgeInsets.all(16),
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        gradient: const LinearGradient(
          colors: [AppColors.primary, AppColors.primaryDark],
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
        ),
        borderRadius: BorderRadius.circular(16),
        boxShadow: [
          BoxShadow(
            color: AppColors.primary.withValues(alpha: 0.3),
            blurRadius: 10,
            offset: const Offset(0, 4),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Row(
            children: [
              Icon(Icons.insights, color: Colors.white, size: 24),
              SizedBox(width: 8),
              Text(
                'Community Overview',
                style: TextStyle(
                  color: Colors.white,
                  fontSize: 18,
                  fontWeight: FontWeight.w600,
                ),
              ),
            ],
          ),
          const SizedBox(height: 20),
          FutureBuilder<Map<String, dynamic>>(
            future: context.read<IssueProvider>().getStatistics(),
            builder: (context, snapshot) {
              if (snapshot.connectionState == ConnectionState.waiting) {
                return const Center(
                  child: CircularProgressIndicator(color: Colors.white),
                );
              }

              final stats = snapshot.data ?? {};
              return Row(
                mainAxisAlignment: MainAxisAlignment.spaceAround,
                children: [
                  _StatItem(
                    label: 'Total Issues',
                    value: '${stats['total'] ?? 0}',
                    icon: Icons.report_outlined,
                  ),
                  _StatItem(
                    label: 'Resolved',
                    value: '${stats['resolved'] ?? 0}',
                    icon: Icons.check_circle_outline,
                  ),
                  _StatItem(
                    label: 'In Progress',
                    value: '${stats['inProgress'] ?? 0}',
                    icon: Icons.engineering_outlined,
                  ),
                  _StatItem(
                    label: 'Resolution',
                    value: '${stats['resolutionRate'] ?? 0}%',
                    icon: Icons.trending_up,
                  ),
                ],
              );
            },
          ),
        ],
      ),
    );
  }
}

class _StatItem extends StatelessWidget {
  final String label;
  final String value;
  final IconData icon;

  const _StatItem({
    required this.label,
    required this.value,
    required this.icon,
  });

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Icon(icon, color: Colors.white70, size: 20),
        const SizedBox(height: 8),
        Text(
          value,
          style: const TextStyle(
            color: Colors.white,
            fontSize: 20,
            fontWeight: FontWeight.bold,
          ),
        ),
        Text(
          label,
          style: const TextStyle(color: Colors.white70, fontSize: 11),
        ),
      ],
    );
  }
}

class _QuickActionsSection extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 16),
      child: Row(
        children: [
          Expanded(
            child: _QuickActionCard(
              icon: Icons.add_circle_outline,
              label: 'Report Issue',
              color: AppColors.secondary,
              onTap: () => Navigator.pushNamed(context, Routes.reportIssue),
            ),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: _QuickActionCard(
              icon: Icons.map_outlined,
              label: 'View Map',
              color: AppColors.accent,
              onTap: () {
                // TODO: Navigate to map view
              },
            ),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: _QuickActionCard(
              icon: Icons.trending_up,
              label: 'Trending',
              color: AppColors.info,
              onTap: () {
                // TODO: Show trending issues
              },
            ),
          ),
        ],
      ),
    );
  }
}

class _QuickActionCard extends StatelessWidget {
  final IconData icon;
  final String label;
  final Color color;
  final VoidCallback onTap;

  const _QuickActionCard({
    required this.icon,
    required this.label,
    required this.color,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.symmetric(vertical: 16),
        decoration: BoxDecoration(
          color: color.withValues(alpha: 0.1),
          borderRadius: BorderRadius.circular(12),
          border: Border.all(color: color.withValues(alpha: 0.2)),
        ),
        child: Column(
          children: [
            Icon(icon, color: color, size: 28),
            const SizedBox(height: 8),
            Text(
              label,
              style: TextStyle(
                color: color,
                fontSize: 12,
                fontWeight: FontWeight.w600,
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _FilterSection extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return Consumer<IssueProvider>(
      builder: (context, issueProvider, _) {
        return Padding(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text(
                    'Recent Issues',
                    style: Theme.of(context).textTheme.titleLarge,
                  ),
                  if (issueProvider.categoryFilter != null ||
                      issueProvider.statusFilter != null)
                    TextButton(
                      onPressed: () => issueProvider.clearFilters(),
                      child: const Text('Clear filters'),
                    ),
                ],
              ),
              const SizedBox(height: 12),
              SingleChildScrollView(
                scrollDirection: Axis.horizontal,
                child: Row(
                  children: [
                    // Category filters
                    ...AppConstants.issueCategories.map((category) {
                      return Padding(
                        padding: const EdgeInsets.only(right: 8),
                        child: CategoryChip(
                          category: category,
                          selected:
                              issueProvider.categoryFilter?.toLowerCase() ==
                              category.toLowerCase(),
                          onTap: () {
                            if (issueProvider.categoryFilter?.toLowerCase() ==
                                category.toLowerCase()) {
                              issueProvider.setFilters(category: null);
                            } else {
                              issueProvider.setFilters(category: category);
                            }
                          },
                        ),
                      );
                    }),
                  ],
                ),
              ),
            ],
          ),
        );
      },
    );
  }
}

class _IssuesList extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return Consumer2<IssueProvider, AuthProvider>(
      builder: (context, issueProvider, authProvider, _) {
        if (issueProvider.isLoading) {
          return const Padding(
            padding: EdgeInsets.all(32),
            child: LoadingIndicator(message: 'Loading issues...'),
          );
        }

        if (issueProvider.issues.isEmpty) {
          return Padding(
            padding: const EdgeInsets.all(32),
            child: EmptyState(
              title: 'No Issues Found',
              message: 'Be the first to report an issue in your community!',
              icon: Icons.inbox_outlined,
              action: ElevatedButton.icon(
                onPressed: () =>
                    Navigator.pushNamed(context, Routes.reportIssue),
                icon: const Icon(Icons.add),
                label: const Text('Report Issue'),
              ),
            ),
          );
        }

        return ListView.builder(
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          itemCount: issueProvider.issues.length,
          itemBuilder: (context, index) {
            final issue = issueProvider.issues[index];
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
        );
      },
    );
  }
}
