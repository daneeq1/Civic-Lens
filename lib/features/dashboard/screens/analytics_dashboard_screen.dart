import 'package:flutter/material.dart';
import '../../../config/theme/app_colors.dart';

/// AI Analytics Dashboard for government agencies
class AnalyticsDashboardScreen extends StatefulWidget {
  const AnalyticsDashboardScreen({super.key});

  @override
  State<AnalyticsDashboardScreen> createState() => _AnalyticsDashboardScreenState();
}

class _AnalyticsDashboardScreenState extends State<AnalyticsDashboardScreen> {
  String _selectedPeriod = 'This Month';
  final List<String> _periods = ['Today', 'This Week', 'This Month', 'This Year'];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Analytics Dashboard'),
        actions: [
          PopupMenuButton<String>(
            icon: const Icon(Icons.calendar_today),
            onSelected: (value) => setState(() => _selectedPeriod = value),
            itemBuilder: (context) => _periods
                .map((p) => PopupMenuItem(value: p, child: Text(p)))
                .toList(),
          ),
          IconButton(
            icon: const Icon(Icons.download),
            onPressed: _exportReport,
            tooltip: 'Export Report',
          ),
        ],
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Period indicator
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
              decoration: BoxDecoration(
                color: AppColors.primary.withValues(alpha: 0.1),
                borderRadius: BorderRadius.circular(20),
              ),
              child: Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Icon(Icons.date_range, size: 16, color: AppColors.primary),
                  const SizedBox(width: 8),
                  Text(
                    _selectedPeriod,
                    style: TextStyle(
                      color: AppColors.primary,
                      fontWeight: FontWeight.w500,
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 20),

            // Key Metrics
            _buildMetricsGrid(),
            const SizedBox(height: 24),

            // Trends Section
            _buildSectionHeader('Issue Trends', 'AI-detected patterns'),
            const SizedBox(height: 12),
            _buildTrendCard(
              title: 'Sanitation Issues Rising',
              description: '45% increase in sanitation complaints in Accra Metro over the past 2 weeks. Concentrated in Osu and La areas.',
              trend: TrendType.up,
              severity: 'High',
              icon: Icons.delete_outline,
            ),
            _buildTrendCard(
              title: 'Road Issues Declining',
              description: 'After recent repairs, road-related complaints have decreased by 23% in Tema Metro.',
              trend: TrendType.down,
              severity: 'Positive',
              icon: Icons.add_road,
            ),
            _buildTrendCard(
              title: 'Water Supply Pattern Detected',
              description: 'Recurring water outage complaints on weekends in Madina. Possible infrastructure capacity issue.',
              trend: TrendType.pattern,
              severity: 'Medium',
              icon: Icons.water_drop,
            ),
            const SizedBox(height: 24),

            // Category Breakdown
            _buildSectionHeader('Category Breakdown', 'Issues by type'),
            const SizedBox(height: 12),
            _buildCategoryBreakdown(),
            const SizedBox(height: 24),

            // Geographic Hotspots
            _buildSectionHeader('Geographic Hotspots', 'High activity areas'),
            const SizedBox(height: 12),
            _buildHotspots(),
            const SizedBox(height: 24),

            // Resolution Performance
            _buildSectionHeader('Resolution Performance', 'Department efficiency'),
            const SizedBox(height: 12),
            _buildPerformanceList(),
            const SizedBox(height: 24),

            // AI Recommendations
            _buildSectionHeader('AI Recommendations', 'Suggested actions'),
            const SizedBox(height: 12),
            _buildRecommendations(),
            const SizedBox(height: 32),
          ],
        ),
      ),
    );
  }

  Widget _buildSectionHeader(String title, String subtitle) {
    return Row(
      children: [
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                title,
                style: const TextStyle(
                  fontSize: 18,
                  fontWeight: FontWeight.bold,
                ),
              ),
              Text(
                subtitle,
                style: TextStyle(fontSize: 12, color: Colors.grey[600]),
              ),
            ],
          ),
        ),
        TextButton(
          onPressed: () {},
          child: const Text('View All'),
        ),
      ],
    );
  }

  Widget _buildMetricsGrid() {
    return GridView.count(
      shrinkWrap: true,
      physics: const NeverScrollableScrollPhysics(),
      crossAxisCount: 2,
      mainAxisSpacing: 12,
      crossAxisSpacing: 12,
      childAspectRatio: 1.5,
      children: [
        _buildMetricCard(
          title: 'Total Issues',
          value: '1,247',
          change: '+12%',
          isPositive: true,
          icon: Icons.report,
          color: Colors.blue,
        ),
        _buildMetricCard(
          title: 'Resolved',
          value: '892',
          change: '+8%',
          isPositive: true,
          icon: Icons.check_circle,
          color: Colors.green,
        ),
        _buildMetricCard(
          title: 'Avg. Resolution',
          value: '4.2 days',
          change: '-15%',
          isPositive: true,
          icon: Icons.timer,
          color: Colors.orange,
        ),
        _buildMetricCard(
          title: 'Active Users',
          value: '5,432',
          change: '+28%',
          isPositive: true,
          icon: Icons.people,
          color: Colors.purple,
        ),
      ],
    );
  }

  Widget _buildMetricCard({
    required String title,
    required String value,
    required String change,
    required bool isPositive,
    required IconData icon,
    required Color color,
  }) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(12),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withValues(alpha: 0.05),
            blurRadius: 10,
            offset: const Offset(0, 2),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Icon(icon, color: color, size: 24),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                decoration: BoxDecoration(
                  color: isPositive ? Colors.green.withValues(alpha: 0.1) : Colors.red.withValues(alpha: 0.1),
                  borderRadius: BorderRadius.circular(4),
                ),
                child: Text(
                  change,
                  style: TextStyle(
                    fontSize: 10,
                    color: isPositive ? Colors.green : Colors.red,
                    fontWeight: FontWeight.w500,
                  ),
                ),
              ),
            ],
          ),
          Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                value,
                style: const TextStyle(
                  fontSize: 22,
                  fontWeight: FontWeight.bold,
                ),
              ),
              Text(
                title,
                style: TextStyle(fontSize: 12, color: Colors.grey[600]),
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildTrendCard({
    required String title,
    required String description,
    required TrendType trend,
    required String severity,
    required IconData icon,
  }) {
    return Card(
      margin: const EdgeInsets.only(bottom: 12),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Container(
              padding: const EdgeInsets.all(10),
              decoration: BoxDecoration(
                color: _getTrendColor(trend).withValues(alpha: 0.1),
                borderRadius: BorderRadius.circular(10),
              ),
              child: Icon(icon, color: _getTrendColor(trend)),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Expanded(
                        child: Text(
                          title,
                          style: const TextStyle(fontWeight: FontWeight.bold),
                        ),
                      ),
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                        decoration: BoxDecoration(
                          color: _getSeverityColor(severity).withValues(alpha: 0.1),
                          borderRadius: BorderRadius.circular(4),
                        ),
                        child: Text(
                          severity,
                          style: TextStyle(
                            fontSize: 10,
                            color: _getSeverityColor(severity),
                            fontWeight: FontWeight.w500,
                          ),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 4),
                  Text(
                    description,
                    style: TextStyle(fontSize: 13, color: Colors.grey[700]),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildCategoryBreakdown() {
    final categories = [
      {'name': 'Sanitation', 'count': 342, 'percent': 28, 'color': Colors.green},
      {'name': 'Roads', 'count': 278, 'percent': 22, 'color': Colors.orange},
      {'name': 'Utilities', 'count': 234, 'percent': 19, 'color': Colors.blue},
      {'name': 'Safety', 'count': 198, 'percent': 16, 'color': Colors.red},
      {'name': 'Other', 'count': 195, 'percent': 15, 'color': Colors.grey},
    ];

    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          children: categories.map((cat) {
            return Padding(
              padding: const EdgeInsets.symmetric(vertical: 8),
              child: Row(
                children: [
                  Container(
                    width: 12,
                    height: 12,
                    decoration: BoxDecoration(
                      color: cat['color'] as Color,
                      shape: BoxShape.circle,
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(child: Text(cat['name'] as String)),
                  SizedBox(
                    width: 100,
                    child: LinearProgressIndicator(
                      value: (cat['percent'] as int) / 100,
                      backgroundColor: Colors.grey[200],
                      valueColor: AlwaysStoppedAnimation<Color>(cat['color'] as Color),
                    ),
                  ),
                  const SizedBox(width: 12),
                  SizedBox(
                    width: 40,
                    child: Text(
                      '${cat['percent']}%',
                      textAlign: TextAlign.right,
                      style: const TextStyle(fontWeight: FontWeight.w500),
                    ),
                  ),
                ],
              ),
            );
          }).toList(),
        ),
      ),
    );
  }

  Widget _buildHotspots() {
    final hotspots = [
      {'area': 'Osu, Accra', 'issues': 87, 'trend': 'up'},
      {'area': 'Madina', 'issues': 65, 'trend': 'up'},
      {'area': 'Tema Community 1', 'issues': 54, 'trend': 'stable'},
      {'area': 'Lapaz', 'issues': 48, 'trend': 'down'},
    ];

    return Card(
      child: Column(
        children: hotspots.asMap().entries.map((entry) {
          final index = entry.key;
          final spot = entry.value;
          return Column(
            children: [
              ListTile(
                leading: CircleAvatar(
                  backgroundColor: AppColors.primary.withValues(alpha: 0.1),
                  child: Text(
                    '${index + 1}',
                    style: TextStyle(
                      color: AppColors.primary,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ),
                title: Text(spot['area'] as String),
                subtitle: Text('${spot['issues']} issues'),
                trailing: Icon(
                  spot['trend'] == 'up'
                      ? Icons.trending_up
                      : spot['trend'] == 'down'
                          ? Icons.trending_down
                          : Icons.trending_flat,
                  color: spot['trend'] == 'up'
                      ? Colors.red
                      : spot['trend'] == 'down'
                          ? Colors.green
                          : Colors.grey,
                ),
              ),
              if (index < hotspots.length - 1) const Divider(height: 1),
            ],
          );
        }).toList(),
      ),
    );
  }

  Widget _buildPerformanceList() {
    final departments = [
      {'name': 'Sanitation Dept', 'rate': 87, 'avg': '3.2 days'},
      {'name': 'Roads & Highways', 'rate': 72, 'avg': '5.8 days'},
      {'name': 'Utilities', 'rate': 65, 'avg': '4.5 days'},
      {'name': 'Public Safety', 'rate': 91, 'avg': '1.5 days'},
    ];

    return Card(
      child: Column(
        children: departments.asMap().entries.map((entry) {
          final index = entry.key;
          final dept = entry.value;
          final rate = dept['rate'] as int;
          return Column(
            children: [
              Padding(
                padding: const EdgeInsets.all(16),
                child: Row(
                  children: [
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            dept['name'] as String,
                            style: const TextStyle(fontWeight: FontWeight.w500),
                          ),
                          Text(
                            'Avg: ${dept['avg']}',
                            style: TextStyle(fontSize: 12, color: Colors.grey[600]),
                          ),
                        ],
                      ),
                    ),
                    SizedBox(
                      width: 100,
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.end,
                        children: [
                          Text(
                            '$rate%',
                            style: TextStyle(
                              fontWeight: FontWeight.bold,
                              color: rate >= 80
                                  ? Colors.green
                                  : rate >= 60
                                      ? Colors.orange
                                      : Colors.red,
                            ),
                          ),
                          const SizedBox(height: 4),
                          LinearProgressIndicator(
                            value: rate / 100,
                            backgroundColor: Colors.grey[200],
                            valueColor: AlwaysStoppedAnimation<Color>(
                              rate >= 80
                                  ? Colors.green
                                  : rate >= 60
                                      ? Colors.orange
                                      : Colors.red,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
              if (index < departments.length - 1) const Divider(height: 1),
            ],
          );
        }).toList(),
      ),
    );
  }

  Widget _buildRecommendations() {
    final recommendations = [
      {
        'title': 'Deploy additional waste collection in Osu',
        'priority': 'High',
        'impact': 'Could reduce complaints by 35%',
      },
      {
        'title': 'Schedule preventive maintenance for water pipes in Madina',
        'priority': 'Medium',
        'impact': 'Prevent weekend outages',
      },
      {
        'title': 'Increase patrol in La area',
        'priority': 'Medium',
        'impact': 'Address rising safety concerns',
      },
    ];

    return Column(
      children: recommendations.map((rec) {
        return Card(
          margin: const EdgeInsets.only(bottom: 8),
          child: ListTile(
            leading: Container(
              padding: const EdgeInsets.all(8),
              decoration: BoxDecoration(
                color: Colors.amber.withValues(alpha: 0.1),
                borderRadius: BorderRadius.circular(8),
              ),
              child: const Icon(Icons.lightbulb, color: Colors.amber),
            ),
            title: Text(rec['title']!),
            subtitle: Text(
              rec['impact']!,
              style: TextStyle(fontSize: 12, color: Colors.grey[600]),
            ),
            trailing: Container(
              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
              decoration: BoxDecoration(
                color: rec['priority'] == 'High'
                    ? Colors.red.withValues(alpha: 0.1)
                    : Colors.orange.withValues(alpha: 0.1),
                borderRadius: BorderRadius.circular(4),
              ),
              child: Text(
                rec['priority']!,
                style: TextStyle(
                  fontSize: 10,
                  color: rec['priority'] == 'High' ? Colors.red : Colors.orange,
                  fontWeight: FontWeight.w500,
                ),
              ),
            ),
          ),
        );
      }).toList(),
    );
  }

  Color _getTrendColor(TrendType trend) {
    switch (trend) {
      case TrendType.up:
        return Colors.red;
      case TrendType.down:
        return Colors.green;
      case TrendType.pattern:
        return Colors.blue;
    }
  }

  Color _getSeverityColor(String severity) {
    switch (severity.toLowerCase()) {
      case 'high':
        return Colors.red;
      case 'medium':
        return Colors.orange;
      case 'positive':
        return Colors.green;
      default:
        return Colors.grey;
    }
  }

  void _exportReport() {
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('Report export started. You will receive an email when ready.')),
    );
  }
}

enum TrendType { up, down, pattern }
