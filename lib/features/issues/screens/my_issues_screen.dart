import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../../config/routes/app_routes.dart';
import '../../../core/providers/auth_provider.dart';
import '../../../core/providers/issue_provider.dart';
import '../../../core/widgets/widgets.dart';

/// Screen showing issues reported by the current user
class MyIssuesScreen extends StatefulWidget {
  const MyIssuesScreen({super.key});

  @override
  State<MyIssuesScreen> createState() => _MyIssuesScreenState();
}

class _MyIssuesScreenState extends State<MyIssuesScreen>
    with SingleTickerProviderStateMixin {
  late TabController _tabController;

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 4, vsync: this);
    _loadIssues();
  }

  @override
  void dispose() {
    _tabController.dispose();
    super.dispose();
  }

  void _loadIssues() {
    final user = context.read<AuthProvider>().user;
    if (user != null) {
      context.read<IssueProvider>().loadMyIssues(user.id);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('My Issues'),
        bottom: TabBar(
          controller: _tabController,
          isScrollable: true,
          tabs: const [
            Tab(text: 'All'),
            Tab(text: 'Submitted'),
            Tab(text: 'In Progress'),
            Tab(text: 'Resolved'),
          ],
        ),
      ),
      body: Consumer2<IssueProvider, AuthProvider>(
        builder: (context, issueProvider, authProvider, _) {
          if (authProvider.user == null) {
            return const EmptyState(
              title: 'Not Signed In',
              message: 'Please sign in to view your reported issues.',
              icon: Icons.lock_outlined,
            );
          }

          final allIssues = issueProvider.myIssues;
          final submittedIssues = allIssues
              .where((i) => i.status == 'submitted' || i.status == 'acknowledged')
              .toList();
          final inProgressIssues =
              allIssues.where((i) => i.status == 'in_progress').toList();
          final resolvedIssues =
              allIssues.where((i) => i.status == 'resolved').toList();

          return TabBarView(
            controller: _tabController,
            children: [
              _IssuesList(issues: allIssues, emptyMessage: 'No issues reported yet'),
              _IssuesList(issues: submittedIssues, emptyMessage: 'No submitted issues'),
              _IssuesList(issues: inProgressIssues, emptyMessage: 'No issues in progress'),
              _IssuesList(issues: resolvedIssues, emptyMessage: 'No resolved issues'),
            ],
          );
        },
      ),
    );
  }
}

class _IssuesList extends StatelessWidget {
  final List issues;
  final String emptyMessage;

  const _IssuesList({
    required this.issues,
    required this.emptyMessage,
  });

  @override
  Widget build(BuildContext context) {
    if (issues.isEmpty) {
      return EmptyState(
        title: emptyMessage,
        icon: Icons.inbox_outlined,
        action: ElevatedButton.icon(
          onPressed: () => Navigator.pushNamed(context, Routes.reportIssue),
          icon: const Icon(Icons.add),
          label: const Text('Report Issue'),
        ),
      );
    }

    return RefreshIndicator(
      onRefresh: () async {
        final user = context.read<AuthProvider>().user;
        if (user != null) {
          context.read<IssueProvider>().loadMyIssues(user.id);
        }
      },
      child: ListView.builder(
        padding: const EdgeInsets.only(top: 8, bottom: 80),
        itemCount: issues.length,
        itemBuilder: (context, index) {
          final issue = issues[index];
          return IssueCard(
            issue: issue,
            showLocation: false,
          );
        },
      ),
    );
  }
}
