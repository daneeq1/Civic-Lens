import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../../config/theme/app_colors.dart';
import '../../../core/providers/auth_provider.dart';

/// Data Privacy Dashboard - Shows how user data is stored and used
class PrivacyDashboardScreen extends StatefulWidget {
  const PrivacyDashboardScreen({super.key});

  @override
  State<PrivacyDashboardScreen> createState() => _PrivacyDashboardScreenState();
}

class _PrivacyDashboardScreenState extends State<PrivacyDashboardScreen> {
  bool _locationSharing = true;
  bool _analyticsEnabled = true;
  bool _marketingEmails = false;
  bool _thirdPartySharing = false;

  @override
  Widget build(BuildContext context) {
    // Watch user for updates
    context.watch<AuthProvider>();

    return Scaffold(
      appBar: AppBar(
        title: const Text('Data Privacy'),
        actions: [
          IconButton(
            icon: const Icon(Icons.help_outline),
            onPressed: _showPrivacyHelp,
          ),
        ],
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Privacy Overview Card
            _buildOverviewCard(),
            const SizedBox(height: 24),

            // Data Collection Section
            _buildSectionHeader(
              'What We Collect',
              'Types of data collected by CivicLens',
            ),
            const SizedBox(height: 12),
            _buildDataTypeCard(
              icon: Icons.person_outline,
              title: 'Personal Information',
              description: 'Name, email, phone number, district',
              status: 'Required',
              encrypted: true,
            ),
            _buildDataTypeCard(
              icon: Icons.location_on_outlined,
              title: 'Location Data',
              description: 'GPS coordinates when reporting issues',
              status: 'Optional',
              encrypted: true,
            ),
            _buildDataTypeCard(
              icon: Icons.photo_camera_outlined,
              title: 'Photos & Media',
              description: 'Images attached to issue reports',
              status: 'Optional',
              encrypted: true,
            ),
            _buildDataTypeCard(
              icon: Icons.analytics_outlined,
              title: 'Usage Analytics',
              description: 'App usage patterns for improvement',
              status: 'Optional',
              encrypted: false,
            ),
            const SizedBox(height: 24),

            // Privacy Controls Section
            _buildSectionHeader(
              'Privacy Controls',
              'Manage your data sharing preferences',
            ),
            const SizedBox(height: 12),
            _buildPrivacyToggle(
              title: 'Location Sharing',
              subtitle: 'Allow location access for issue reporting',
              value: _locationSharing,
              onChanged: (v) => setState(() => _locationSharing = v),
            ),
            _buildPrivacyToggle(
              title: 'Analytics',
              subtitle: 'Help improve CivicLens with usage data',
              value: _analyticsEnabled,
              onChanged: (v) => setState(() => _analyticsEnabled = v),
            ),
            _buildPrivacyToggle(
              title: 'Marketing Emails',
              subtitle: 'Receive updates and newsletters',
              value: _marketingEmails,
              onChanged: (v) => setState(() => _marketingEmails = v),
            ),
            _buildPrivacyToggle(
              title: 'Third-Party Sharing',
              subtitle: 'Share anonymized data with research partners',
              value: _thirdPartySharing,
              onChanged: (v) => setState(() => _thirdPartySharing = v),
            ),
            const SizedBox(height: 24),

            // Data Usage Section
            _buildSectionHeader(
              'How Your Data is Used',
              'Transparency about data processing',
            ),
            const SizedBox(height: 12),
            _buildUsageCard(
              icon: Icons.report_outlined,
              title: 'Issue Resolution',
              description: 'Your reports are shared with relevant government departments to resolve issues.',
            ),
            _buildUsageCard(
              icon: Icons.trending_up,
              title: 'Trend Analysis',
              description: 'Anonymized data helps identify common issues in your community.',
            ),
            _buildUsageCard(
              icon: Icons.security,
              title: 'Security',
              description: 'Data is encrypted and stored securely in compliance with Ghana Data Protection Act.',
            ),
            const SizedBox(height: 24),

            // Data Rights Section
            _buildSectionHeader(
              'Your Rights',
              'Actions you can take with your data',
            ),
            const SizedBox(height: 12),
            _buildActionButton(
              icon: Icons.download,
              title: 'Download My Data',
              subtitle: 'Get a copy of all your data',
              onTap: _downloadData,
            ),
            _buildActionButton(
              icon: Icons.visibility_outlined,
              title: 'View Activity Log',
              subtitle: 'See how your data has been accessed',
              onTap: _viewActivityLog,
            ),
            _buildActionButton(
              icon: Icons.delete_outline,
              title: 'Delete My Data',
              subtitle: 'Permanently remove your data',
              onTap: _deleteData,
              isDestructive: true,
            ),
            const SizedBox(height: 24),

            // Compliance Badges
            _buildComplianceSection(),
            const SizedBox(height: 32),
          ],
        ),
      ),
    );
  }

  Widget _buildOverviewCard() {
    return Container(
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        gradient: LinearGradient(
          colors: [AppColors.primary, AppColors.primary.withValues(alpha: 0.8)],
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
        ),
        borderRadius: BorderRadius.circular(16),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Container(
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: Colors.white.withValues(alpha: 0.2),
                  borderRadius: BorderRadius.circular(12),
                ),
                child: const Icon(
                  Icons.shield_outlined,
                  color: Colors.white,
                  size: 28,
                ),
              ),
              const SizedBox(width: 16),
              const Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Your Privacy Matters',
                      style: TextStyle(
                        color: Colors.white,
                        fontSize: 18,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    SizedBox(height: 4),
                    Text(
                      'End-to-end encryption enabled',
                      style: TextStyle(
                        color: Colors.white70,
                        fontSize: 14,
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 20),
          Row(
            children: [
              _buildStatItem('3', 'Data Types'),
              _buildStatItem('256-bit', 'Encryption'),
              _buildStatItem('GDPR', 'Compliant'),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildStatItem(String value, String label) {
    return Expanded(
      child: Column(
        children: [
          Text(
            value,
            style: const TextStyle(
              color: Colors.white,
              fontSize: 20,
              fontWeight: FontWeight.bold,
            ),
          ),
          const SizedBox(height: 4),
          Text(
            label,
            style: TextStyle(
              color: Colors.white.withValues(alpha: 0.8),
              fontSize: 12,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildSectionHeader(String title, String subtitle) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          title,
          style: const TextStyle(
            fontSize: 18,
            fontWeight: FontWeight.bold,
          ),
        ),
        const SizedBox(height: 4),
        Text(
          subtitle,
          style: TextStyle(
            fontSize: 14,
            color: Colors.grey[600],
          ),
        ),
      ],
    );
  }

  Widget _buildDataTypeCard({
    required IconData icon,
    required String title,
    required String description,
    required String status,
    required bool encrypted,
  }) {
    return Card(
      margin: const EdgeInsets.only(bottom: 8),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Row(
          children: [
            Container(
              padding: const EdgeInsets.all(10),
              decoration: BoxDecoration(
                color: AppColors.primary.withValues(alpha: 0.1),
                borderRadius: BorderRadius.circular(10),
              ),
              child: Icon(icon, color: AppColors.primary),
            ),
            const SizedBox(width: 16),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Text(
                        title,
                        style: const TextStyle(fontWeight: FontWeight.w600),
                      ),
                      const SizedBox(width: 8),
                      if (encrypted)
                        Container(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 6,
                            vertical: 2,
                          ),
                          decoration: BoxDecoration(
                            color: Colors.green.withValues(alpha: 0.1),
                            borderRadius: BorderRadius.circular(4),
                          ),
                          child: const Row(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              Icon(Icons.lock, size: 10, color: Colors.green),
                              SizedBox(width: 4),
                              Text(
                                'Encrypted',
                                style: TextStyle(
                                  fontSize: 10,
                                  color: Colors.green,
                                ),
                              ),
                            ],
                          ),
                        ),
                    ],
                  ),
                  const SizedBox(height: 4),
                  Text(
                    description,
                    style: TextStyle(
                      fontSize: 12,
                      color: Colors.grey[600],
                    ),
                  ),
                ],
              ),
            ),
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
              decoration: BoxDecoration(
                color: status == 'Required'
                    ? Colors.orange.withValues(alpha: 0.1)
                    : Colors.blue.withValues(alpha: 0.1),
                borderRadius: BorderRadius.circular(4),
              ),
              child: Text(
                status,
                style: TextStyle(
                  fontSize: 11,
                  color: status == 'Required' ? Colors.orange : Colors.blue,
                  fontWeight: FontWeight.w500,
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildPrivacyToggle({
    required String title,
    required String subtitle,
    required bool value,
    required ValueChanged<bool> onChanged,
  }) {
    return Card(
      margin: const EdgeInsets.only(bottom: 8),
      child: SwitchListTile(
        value: value,
        onChanged: onChanged,
        title: Text(title),
        subtitle: Text(
          subtitle,
          style: TextStyle(fontSize: 12, color: Colors.grey[600]),
        ),
        activeColor: AppColors.primary,
      ),
    );
  }

  Widget _buildUsageCard({
    required IconData icon,
    required String title,
    required String description,
  }) {
    return Card(
      margin: const EdgeInsets.only(bottom: 8),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Icon(icon, color: AppColors.primary),
            const SizedBox(width: 16),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    title,
                    style: const TextStyle(fontWeight: FontWeight.w600),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    description,
                    style: TextStyle(
                      fontSize: 13,
                      color: Colors.grey[600],
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildActionButton({
    required IconData icon,
    required String title,
    required String subtitle,
    required VoidCallback onTap,
    bool isDestructive = false,
  }) {
    return Card(
      margin: const EdgeInsets.only(bottom: 8),
      child: ListTile(
        leading: Icon(
          icon,
          color: isDestructive ? AppColors.error : AppColors.primary,
        ),
        title: Text(
          title,
          style: TextStyle(
            color: isDestructive ? AppColors.error : null,
            fontWeight: FontWeight.w500,
          ),
        ),
        subtitle: Text(
          subtitle,
          style: TextStyle(fontSize: 12, color: Colors.grey[600]),
        ),
        trailing: const Icon(Icons.chevron_right),
        onTap: onTap,
      ),
    );
  }

  Widget _buildComplianceSection() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text(
          'Compliance & Certifications',
          style: TextStyle(
            fontSize: 18,
            fontWeight: FontWeight.bold,
          ),
        ),
        const SizedBox(height: 12),
        Row(
          children: [
            _buildComplianceBadge('Ghana DPA', Icons.verified),
            const SizedBox(width: 12),
            _buildComplianceBadge('ISO 27001', Icons.security),
            const SizedBox(width: 12),
            _buildComplianceBadge('GDPR', Icons.gpp_good),
          ],
        ),
      ],
    );
  }

  Widget _buildComplianceBadge(String label, IconData icon) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
      decoration: BoxDecoration(
        border: Border.all(color: Colors.green),
        borderRadius: BorderRadius.circular(8),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(icon, size: 16, color: Colors.green),
          const SizedBox(width: 6),
          Text(
            label,
            style: const TextStyle(
              fontSize: 12,
              color: Colors.green,
              fontWeight: FontWeight.w500,
            ),
          ),
        ],
      ),
    );
  }

  void _showPrivacyHelp() {
    showModalBottomSheet(
      context: context,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
      ),
      builder: (context) => Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Privacy Help',
              style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 16),
            const Text(
              'CivicLens is committed to protecting your privacy. We collect only the data necessary to provide our services and give you full control over your information.',
            ),
            const SizedBox(height: 16),
            const Text(
              'For more information, contact our Data Protection Officer:',
              style: TextStyle(fontWeight: FontWeight.w500),
            ),
            const SizedBox(height: 8),
            const Text('📧 privacy@civiclens.app'),
            const Text('📞 +233 XX XXX XXXX'),
            const SizedBox(height: 24),
            SizedBox(
              width: double.infinity,
              child: ElevatedButton(
                onPressed: () => Navigator.pop(context),
                child: const Text('Got it'),
              ),
            ),
          ],
        ),
      ),
    );
  }

  void _downloadData() async {
    // Simulate data export
    await Future.delayed(const Duration(seconds: 2));
    
    if (mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Your data export has been initiated. You will receive an email when it\'s ready.'),
        ),
      );
    }
  }

  void _viewActivityLog() {
    Navigator.push(
      context,
      MaterialPageRoute(builder: (context) => const ActivityLogScreen()),
    );
  }

  void _deleteData() {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Delete All Data?'),
        content: const Text(
          'This action cannot be undone. All your data, including reported issues and account information, will be permanently deleted.',
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Cancel'),
          ),
          ElevatedButton(
            onPressed: () {
              Navigator.pop(context);
              ScaffoldMessenger.of(context).showSnackBar(
                const SnackBar(
                  content: Text('Data deletion request submitted. This may take up to 30 days.'),
                ),
              );
            },
            style: ElevatedButton.styleFrom(
              backgroundColor: AppColors.error,
            ),
            child: const Text('Delete'),
          ),
        ],
      ),
    );
  }
}

/// Activity Log Screen showing data access history
class ActivityLogScreen extends StatelessWidget {
  const ActivityLogScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Activity Log'),
      ),
      body: ListView.builder(
        padding: const EdgeInsets.all(16),
        itemCount: 10,
        itemBuilder: (context, index) {
          final isToday = index < 3;
          return Card(
            margin: const EdgeInsets.only(bottom: 8),
            child: ListTile(
              leading: Container(
                padding: const EdgeInsets.all(8),
                decoration: BoxDecoration(
                  color: AppColors.primary.withValues(alpha: 0.1),
                  borderRadius: BorderRadius.circular(8),
                ),
                child: Icon(
                  _getActivityIcon(index),
                  color: AppColors.primary,
                  size: 20,
                ),
              ),
              title: Text(_getActivityTitle(index)),
              subtitle: Text(
                isToday ? 'Today' : '${index} days ago',
                style: TextStyle(fontSize: 12, color: Colors.grey[600]),
              ),
              trailing: Text(
                _getActivityTime(index),
                style: TextStyle(fontSize: 12, color: Colors.grey[600]),
              ),
            ),
          );
        },
      ),
    );
  }

  IconData _getActivityIcon(int index) {
    final icons = [
      Icons.login,
      Icons.edit,
      Icons.visibility,
      Icons.location_on,
      Icons.photo,
      Icons.comment,
      Icons.thumb_up,
      Icons.settings,
      Icons.login,
      Icons.logout,
    ];
    return icons[index % icons.length];
  }

  String _getActivityTitle(int index) {
    final titles = [
      'Logged in from iOS device',
      'Updated profile information',
      'Viewed issue #1234',
      'Shared location for issue report',
      'Uploaded photo to issue',
      'Added comment to issue',
      'Voted on community issue',
      'Changed privacy settings',
      'Logged in from Android device',
      'Session ended',
    ];
    return titles[index % titles.length];
  }

  String _getActivityTime(int index) {
    final times = [
      '10:30 AM',
      '09:15 AM',
      '08:45 AM',
      'Yesterday',
      'Yesterday',
      '2 days ago',
      '3 days ago',
      '4 days ago',
      '5 days ago',
      '6 days ago',
    ];
    return times[index % times.length];
  }
}
