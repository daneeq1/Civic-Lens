import 'dart:ui';
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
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
    final user = context.read<AuthProvider>().user;

    // Pre-filter issues to the official's district if they are a local assembly official
    if (user != null && user.isLocalAssembly && user.district != null) {
      issueProvider.setFilters(district: user.district);
    }

    issueProvider.loadIssues();
    issueProvider.loadTrendingIssues();
  }

  @override
  Widget build(BuildContext context) {
    final user = context.watch<AuthProvider>().user;
    final firstName = user?.displayName.split(' ').first ?? 'Citizen';

    return Scaffold(
      backgroundColor: const Color(0xFFF0F4FF),
      body: RefreshIndicator(
        onRefresh: () async => _loadData(),
        child: CustomScrollView(
          physics: const AlwaysScrollableScrollPhysics(),
          slivers: [
            // Modern hero header
            SliverToBoxAdapter(
              child: _HeroHeader(firstName: firstName),
            ),
            // Quick Actions
            SliverToBoxAdapter(
              child: _QuickActionsSection(),
            ),
            // Filter chips
            SliverToBoxAdapter(
              child: _FilterSection(),
            ),
            // Issues
            SliverToBoxAdapter(
              child: _IssuesList(),
            ),
            const SliverToBoxAdapter(child: SizedBox(height: 100)),
          ],
        ),
      ),
    );
  }
}

class _HeroHeader extends StatelessWidget {
  final String firstName;
  const _HeroHeader({required this.firstName});

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: const BoxDecoration(
        gradient: LinearGradient(
          colors: [Color(0xFF003C8F), Color(0xFF1565C0), Color(0xFF1976D2)],
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
        ),
        borderRadius: BorderRadius.only(
          bottomLeft: Radius.circular(32),
          bottomRight: Radius.circular(32),
        ),
      ),
      child: Stack(
        children: [
          // Decorative circle
          Positioned(
            top: -30,
            right: -30,
            child: Container(
              width: 160,
              height: 160,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                color: Colors.white.withValues(alpha: 0.06),
              ),
            ),
          ),
          SafeArea(
            bottom: false,
            child: Padding(
              padding: const EdgeInsets.fromLTRB(20, 16, 20, 28),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  // Top bar
                  Row(
                    children: [
                      Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            'Good day, $firstName 👋',
                            style: const TextStyle(
                              color: Colors.white,
                              fontSize: 20,
                              fontWeight: FontWeight.bold,
                            ),
                          ),
                          const SizedBox(height: 2),
                          Text(
                            'Make your community better',
                            style: TextStyle(
                              color: Colors.white.withValues(alpha: 0.7),
                              fontSize: 13,
                            ),
                          ),
                        ],
                      ),
                      const Spacer(),
                      IconButton(
                        icon: const Icon(Icons.notifications_outlined,
                            color: Colors.white),
                        onPressed: () {},
                      ),
                    ],
                  ),
                  const SizedBox(height: 24),

                  // Stats row
                  FutureBuilder<Map<String, dynamic>>(
                    future: context.read<IssueProvider>().getStatistics(),
                    builder: (context, snapshot) {
                      final stats = snapshot.data ?? {};
                      return Row(
                        children: [
                          _StatPill(
                            label: 'Total',
                            value: '${stats['total'] ?? 0}',
                            icon: Icons.report_outlined,
                          ),
                          const SizedBox(width: 8),
                          _StatPill(
                            label: 'Resolved',
                            value: '${stats['resolved'] ?? 0}',
                            icon: Icons.check_circle_outline,
                          ),
                          const SizedBox(width: 8),
                          _StatPill(
                            label: 'Progress',
                            value: '${stats['resolutionRate'] ?? 0}%',
                            icon: Icons.trending_up,
                          ),
                        ],
                      );
                    },
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _StatPill extends StatelessWidget {
  final String label;
  final String value;
  final IconData icon;

  const _StatPill({
    required this.label,
    required this.value,
    required this.icon,
  });

  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: ClipRRect(
        borderRadius: BorderRadius.circular(14),
        child: BackdropFilter(
          filter: ImageFilter.blur(sigmaX: 8, sigmaY: 8),
          child: Container(
            padding: const EdgeInsets.symmetric(vertical: 12, horizontal: 10),
            decoration: BoxDecoration(
              color: Colors.white.withValues(alpha: 0.15),
              borderRadius: BorderRadius.circular(14),
              border: Border.all(color: Colors.white.withValues(alpha: 0.2)),
            ),
            child: Column(
              children: [
                Icon(icon, color: Colors.white70, size: 18),
                const SizedBox(height: 6),
                Text(
                  value,
                  style: const TextStyle(
                    color: Colors.white,
                    fontSize: 18,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                Text(
                  label,
                  style: TextStyle(
                    color: Colors.white.withValues(alpha: 0.75),
                    fontSize: 11,
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _QuickActionsSection extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(16, 20, 16, 4),
      child: Row(
        children: [
          Expanded(
            child: _QuickActionCard(
              icon: Icons.add_circle_outline,
              label: 'Report Issue',
              gradient: const LinearGradient(
                colors: [Color(0xFF2E7D32), Color(0xFF43A047)],
              ),
              onTap: () => Navigator.pushNamed(context, Routes.reportIssue),
            ),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: _QuickActionCard(
              icon: Icons.map_outlined,
              label: 'View Map',
              gradient: const LinearGradient(
                colors: [Color(0xFF0277BD), Color(0xFF039BE5)],
              ),
              onTap: () {},
            ),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: _QuickActionCard(
              icon: Icons.trending_up,
              label: 'Trending',
              gradient: const LinearGradient(
                colors: [Color(0xFFE65100), Color(0xFFFB8C00)],
              ),
              onTap: () {},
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
  final Gradient gradient;
  final VoidCallback onTap;

  const _QuickActionCard({
    required this.icon,
    required this.label,
    required this.gradient,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.symmetric(vertical: 16),
        decoration: BoxDecoration(
          gradient: gradient,
          borderRadius: BorderRadius.circular(16),
          boxShadow: [
            BoxShadow(
              color: Colors.black.withValues(alpha: 0.12),
              blurRadius: 8,
              offset: const Offset(0, 4),
            ),
          ],
        ),
        child: Column(
          children: [
            Icon(icon, color: Colors.white, size: 26),
            const SizedBox(height: 6),
            Text(
              label,
              style: const TextStyle(
                color: Colors.white,
                fontSize: 11,
                fontWeight: FontWeight.w600,
              ),
              textAlign: TextAlign.center,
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
