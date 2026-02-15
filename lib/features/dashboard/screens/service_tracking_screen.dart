import 'package:flutter/material.dart';
import '../../../config/theme/app_colors.dart';
import '../../../core/widgets/common_widgets.dart';

/// Service request tracking screen
class ServiceTrackingScreen extends StatefulWidget {
  const ServiceTrackingScreen({super.key});

  @override
  State<ServiceTrackingScreen> createState() => _ServiceTrackingScreenState();
}

class _ServiceTrackingScreenState extends State<ServiceTrackingScreen>
    with SingleTickerProviderStateMixin {
  late TabController _tabController;

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 3, vsync: this);
  }

  @override
  void dispose() {
    _tabController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Service Tracking'),
        bottom: TabBar(
          controller: _tabController,
          tabs: const [
            Tab(text: 'My Requests'),
            Tab(text: 'Issue Status'),
            Tab(text: 'Services'),
          ],
        ),
      ),
      body: TabBarView(
        controller: _tabController,
        children: [
          _buildMyRequests(),
          _buildIssueStatus(),
          _buildServices(),
        ],
      ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () => _showNewRequestSheet(context),
        icon: const Icon(Icons.add),
        label: const Text('New Request'),
      ),
    );
  }

  Widget _buildMyRequests() {
    final requests = _getMockRequests();

    if (requests.isEmpty) {
      return const EmptyState(
        title: 'No Service Requests',
        message: 'You haven\'t made any service requests yet.',
        icon: Icons.receipt_long,
      );
    }

    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: requests.length,
      itemBuilder: (context, index) {
        return _buildRequestCard(requests[index]);
      },
    );
  }

  Widget _buildRequestCard(ServiceRequest request) {
    return Card(
      margin: const EdgeInsets.only(bottom: 12),
      child: InkWell(
        onTap: () => _showRequestDetails(request),
        borderRadius: BorderRadius.circular(12),
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  Container(
                    padding: const EdgeInsets.all(10),
                    decoration: BoxDecoration(
                      color: _getTypeColor(request.type).withValues(alpha: 0.1),
                      borderRadius: BorderRadius.circular(10),
                    ),
                    child: Icon(
                      _getTypeIcon(request.type),
                      color: _getTypeColor(request.type),
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          request.title,
                          style: const TextStyle(fontWeight: FontWeight.bold),
                        ),
                        Text(
                          request.type,
                          style: TextStyle(fontSize: 12, color: Colors.grey[600]),
                        ),
                      ],
                    ),
                  ),
                  _buildStatusBadge(request.status),
                ],
              ),
              const SizedBox(height: 16),

              // Progress timeline
              _buildProgressTimeline(request),
              const SizedBox(height: 12),

              // Details row
              Row(
                children: [
                  Icon(Icons.confirmation_number, size: 14, color: Colors.grey[600]),
                  const SizedBox(width: 4),
                  Text(
                    request.trackingId,
                    style: TextStyle(fontSize: 12, color: Colors.grey[600]),
                  ),
                  const Spacer(),
                  Icon(Icons.calendar_today, size: 14, color: Colors.grey[600]),
                  const SizedBox(width: 4),
                  Text(
                    _formatDate(request.createdAt),
                    style: TextStyle(fontSize: 12, color: Colors.grey[600]),
                  ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildProgressTimeline(ServiceRequest request) {
    final steps = ['Submitted', 'Processing', 'Review', 'Completed'];
    final currentStep = _getStepIndex(request.status);

    return Row(
      children: List.generate(steps.length * 2 - 1, (index) {
        if (index.isOdd) {
          // Line
          final stepIndex = index ~/ 2;
          return Expanded(
            child: Container(
              height: 3,
              color: stepIndex < currentStep
                  ? AppColors.primary
                  : Colors.grey[300],
            ),
          );
        } else {
          // Circle
          final stepIndex = index ~/ 2;
          final isCompleted = stepIndex < currentStep;
          final isCurrent = stepIndex == currentStep;

          return Container(
            width: 24,
            height: 24,
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              color: isCompleted || isCurrent
                  ? AppColors.primary
                  : Colors.grey[300],
              border: isCurrent
                  ? Border.all(color: AppColors.primary, width: 3)
                  : null,
            ),
            child: isCompleted
                ? const Icon(Icons.check, size: 14, color: Colors.white)
                : isCurrent
                    ? Container(
                        margin: const EdgeInsets.all(5),
                        decoration: const BoxDecoration(
                          shape: BoxShape.circle,
                          color: Colors.white,
                        ),
                      )
                    : null,
          );
        }
      }),
    );
  }

  Widget _buildStatusBadge(String status) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
      decoration: BoxDecoration(
        color: _getStatusColor(status).withValues(alpha: 0.1),
        borderRadius: BorderRadius.circular(12),
      ),
      child: Text(
        status,
        style: TextStyle(
          fontSize: 11,
          color: _getStatusColor(status),
          fontWeight: FontWeight.w500,
        ),
      ),
    );
  }

  Widget _buildIssueStatus() {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Track an issue input
          TextField(
            decoration: InputDecoration(
              hintText: 'Enter Issue or Request ID',
              prefixIcon: const Icon(Icons.search),
              suffixIcon: IconButton(
                icon: const Icon(Icons.qr_code_scanner),
                onPressed: () {},
              ),
              border: OutlineInputBorder(
                borderRadius: BorderRadius.circular(12),
              ),
            ),
          ),
          const SizedBox(height: 24),

          // Recent tracked issues
          const Text(
            'Recently Tracked',
            style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 12),
          _buildTrackedIssue('ISS-2024-001234', 'Pothole on Ring Road', 'In Progress'),
          _buildTrackedIssue('REQ-2024-005678', 'Building Permit Application', 'Under Review'),
          _buildTrackedIssue('ISS-2024-001200', 'Street Light Repair', 'Completed'),
        ],
      ),
    );
  }

  Widget _buildTrackedIssue(String id, String title, String status) {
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
            id.startsWith('REQ') ? Icons.receipt : Icons.report,
            color: AppColors.primary,
            size: 20,
          ),
        ),
        title: Text(title, style: const TextStyle(fontSize: 14)),
        subtitle: Text(id, style: TextStyle(fontSize: 11, color: Colors.grey[600])),
        trailing: _buildStatusBadge(status),
        onTap: () {},
      ),
    );
  }

  Widget _buildServices() {
    final services = [
      {'name': 'Building Permits', 'icon': Icons.home_work, 'time': '5-10 days'},
      {'name': 'Business Registration', 'icon': Icons.store, 'time': '3-5 days'},
      {'name': 'Birth Certificate', 'icon': Icons.child_care, 'time': '1-3 days'},
      {'name': 'Property Tax', 'icon': Icons.account_balance, 'time': 'Instant'},
      {'name': 'Waste Collection', 'icon': Icons.delete, 'time': '2-4 hours'},
      {'name': 'Street Naming', 'icon': Icons.signpost, 'time': '7-14 days'},
      {'name': 'Drainage Request', 'icon': Icons.water, 'time': '5-7 days'},
      {'name': 'Public Events Permit', 'icon': Icons.event, 'time': '3-5 days'},
    ];

    return GridView.builder(
      padding: const EdgeInsets.all(16),
      gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
        crossAxisCount: 2,
        mainAxisSpacing: 12,
        crossAxisSpacing: 12,
        childAspectRatio: 1.2,
      ),
      itemCount: services.length,
      itemBuilder: (context, index) {
        final service = services[index];
        return Card(
          child: InkWell(
            onTap: () => _showServiceInfo(service['name'] as String),
            borderRadius: BorderRadius.circular(12),
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Container(
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: AppColors.primary.withValues(alpha: 0.1),
                      shape: BoxShape.circle,
                    ),
                    child: Icon(
                      service['icon'] as IconData,
                      color: AppColors.primary,
                      size: 28,
                    ),
                  ),
                  const SizedBox(height: 12),
                  Text(
                    service['name'] as String,
                    textAlign: TextAlign.center,
                    style: const TextStyle(
                      fontWeight: FontWeight.w500,
                      fontSize: 13,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    service['time'] as String,
                    style: TextStyle(fontSize: 11, color: Colors.grey[600]),
                  ),
                ],
              ),
            ),
          ),
        );
      },
    );
  }

  void _showRequestDetails(ServiceRequest request) {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
      ),
      builder: (context) => DraggableScrollableSheet(
        initialChildSize: 0.7,
        minChildSize: 0.5,
        maxChildSize: 0.95,
        expand: false,
        builder: (context, scrollController) => SingleChildScrollView(
          controller: scrollController,
          padding: const EdgeInsets.all(24),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Center(
                child: Container(
                  width: 40,
                  height: 4,
                  decoration: BoxDecoration(
                    color: Colors.grey[300],
                    borderRadius: BorderRadius.circular(2),
                  ),
                ),
              ),
              const SizedBox(height: 24),
              Row(
                children: [
                  Expanded(
                    child: Text(
                      request.title,
                      style: const TextStyle(fontSize: 20, fontWeight: FontWeight.bold),
                    ),
                  ),
                  _buildStatusBadge(request.status),
                ],
              ),
              const SizedBox(height: 8),
              Text(
                'Tracking ID: ${request.trackingId}',
                style: TextStyle(color: Colors.grey[600]),
              ),
              const SizedBox(height: 24),

              // Timeline
              const Text(
                'Status Timeline',
                style: TextStyle(fontWeight: FontWeight.bold),
              ),
              const SizedBox(height: 16),
              _buildDetailedTimeline(request),
              const SizedBox(height: 24),

              // Details
              const Text(
                'Request Details',
                style: TextStyle(fontWeight: FontWeight.bold),
              ),
              const SizedBox(height: 12),
              _buildDetailRow('Type', request.type),
              _buildDetailRow('Submitted', _formatDate(request.createdAt)),
              _buildDetailRow('Department', request.department),
              if (request.assignedTo != null)
                _buildDetailRow('Assigned To', request.assignedTo!),
              if (request.estimatedCompletion != null)
                _buildDetailRow('Est. Completion', _formatDate(request.estimatedCompletion!)),
              const SizedBox(height: 24),

              // Actions
              Row(
                children: [
                  Expanded(
                    child: OutlinedButton.icon(
                      onPressed: () {},
                      icon: const Icon(Icons.message),
                      label: const Text('Contact'),
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: ElevatedButton.icon(
                      onPressed: () {},
                      icon: const Icon(Icons.refresh),
                      label: const Text('Update'),
                    ),
                  ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildDetailedTimeline(ServiceRequest request) {
    final timeline = [
      {'status': 'Submitted', 'date': request.createdAt, 'completed': true},
      {'status': 'Under Review', 'date': request.createdAt.add(const Duration(hours: 2)), 'completed': true},
      {'status': 'Processing', 'date': request.createdAt.add(const Duration(days: 1)), 'completed': request.status != 'Submitted'},
      {'status': 'Completed', 'date': null, 'completed': request.status == 'Completed'},
    ];

    return Column(
      children: timeline.asMap().entries.map((entry) {
        final index = entry.key;
        final item = entry.value;
        final isLast = index == timeline.length - 1;
        final isCompleted = item['completed'] as bool;

        return Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Column(
              children: [
                Container(
                  width: 20,
                  height: 20,
                  decoration: BoxDecoration(
                    shape: BoxShape.circle,
                    color: isCompleted ? AppColors.primary : Colors.grey[300],
                  ),
                  child: isCompleted
                      ? const Icon(Icons.check, size: 12, color: Colors.white)
                      : null,
                ),
                if (!isLast)
                  Container(
                    width: 2,
                    height: 40,
                    color: isCompleted ? AppColors.primary : Colors.grey[300],
                  ),
              ],
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Padding(
                padding: const EdgeInsets.only(bottom: 24),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      item['status'] as String,
                      style: TextStyle(
                        fontWeight: FontWeight.w500,
                        color: isCompleted ? Colors.black : Colors.grey,
                      ),
                    ),
                    if (item['date'] != null)
                      Text(
                        _formatDateTime(item['date'] as DateTime),
                        style: TextStyle(fontSize: 12, color: Colors.grey[600]),
                      ),
                  ],
                ),
              ),
            ),
          ],
        );
      }).toList(),
    );
  }

  Widget _buildDetailRow(String label, String value) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 6),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: 120,
            child: Text(
              label,
              style: TextStyle(color: Colors.grey[600]),
            ),
          ),
          Expanded(
            child: Text(
              value,
              style: const TextStyle(fontWeight: FontWeight.w500),
            ),
          ),
        ],
      ),
    );
  }

  void _showNewRequestSheet(BuildContext context) {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
      ),
      builder: (context) => Padding(
        padding: EdgeInsets.only(
          bottom: MediaQuery.of(context).viewInsets.bottom,
          left: 24,
          right: 24,
          top: 24,
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            const Text(
              'New Service Request',
              style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 20),
            DropdownButtonFormField<String>(
              decoration: const InputDecoration(labelText: 'Service Type'),
              items: ['Building Permit', 'Business Registration', 'Drainage Request', 'Other']
                  .map((s) => DropdownMenuItem(value: s, child: Text(s)))
                  .toList(),
              onChanged: (value) {},
            ),
            const SizedBox(height: 16),
            TextFormField(
              decoration: const InputDecoration(
                labelText: 'Description',
                hintText: 'Describe your request...',
              ),
              maxLines: 3,
            ),
            const SizedBox(height: 24),
            ElevatedButton(
              onPressed: () {
                Navigator.pop(context);
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(content: Text('Request submitted! Tracking ID: REQ-2024-009999')),
                );
              },
              child: const Text('Submit Request'),
            ),
            const SizedBox(height: 24),
          ],
        ),
      ),
    );
  }

  void _showServiceInfo(String serviceName) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text('$serviceName - Coming soon!')),
    );
  }

  IconData _getTypeIcon(String type) {
    switch (type.toLowerCase()) {
      case 'permit':
        return Icons.description;
      case 'complaint':
        return Icons.report;
      case 'request':
        return Icons.request_page;
      default:
        return Icons.receipt;
    }
  }

  Color _getTypeColor(String type) {
    switch (type.toLowerCase()) {
      case 'permit':
        return Colors.blue;
      case 'complaint':
        return Colors.orange;
      case 'request':
        return Colors.green;
      default:
        return AppColors.primary;
    }
  }

  Color _getStatusColor(String status) {
    switch (status.toLowerCase()) {
      case 'completed':
        return Colors.green;
      case 'in progress':
      case 'processing':
        return Colors.blue;
      case 'under review':
        return Colors.orange;
      case 'submitted':
        return Colors.grey;
      default:
        return Colors.grey;
    }
  }

  int _getStepIndex(String status) {
    switch (status.toLowerCase()) {
      case 'submitted':
        return 1;
      case 'processing':
      case 'in progress':
        return 2;
      case 'under review':
        return 3;
      case 'completed':
        return 4;
      default:
        return 0;
    }
  }

  String _formatDate(DateTime date) {
    return '${date.day}/${date.month}/${date.year}';
  }

  String _formatDateTime(DateTime date) {
    return '${date.day}/${date.month}/${date.year} ${date.hour}:${date.minute.toString().padLeft(2, '0')}';
  }

  List<ServiceRequest> _getMockRequests() {
    return [
      ServiceRequest(
        id: '1',
        trackingId: 'REQ-2024-001234',
        title: 'Building Permit Application',
        type: 'Permit',
        status: 'Processing',
        department: 'Physical Planning',
        createdAt: DateTime.now().subtract(const Duration(days: 3)),
        estimatedCompletion: DateTime.now().add(const Duration(days: 7)),
        assignedTo: 'Kwame Adjei',
      ),
      ServiceRequest(
        id: '2',
        trackingId: 'REQ-2024-001100',
        title: 'Waste Collection Schedule Change',
        type: 'Request',
        status: 'Under Review',
        department: 'Sanitation',
        createdAt: DateTime.now().subtract(const Duration(days: 1)),
      ),
      ServiceRequest(
        id: '3',
        trackingId: 'REQ-2024-000890',
        title: 'Street Light Installation',
        type: 'Complaint',
        status: 'Completed',
        department: 'Utilities',
        createdAt: DateTime.now().subtract(const Duration(days: 14)),
      ),
    ];
  }
}

class ServiceRequest {
  final String id;
  final String trackingId;
  final String title;
  final String type;
  final String status;
  final String department;
  final DateTime createdAt;
  final DateTime? estimatedCompletion;
  final String? assignedTo;

  ServiceRequest({
    required this.id,
    required this.trackingId,
    required this.title,
    required this.type,
    required this.status,
    required this.department,
    required this.createdAt,
    this.estimatedCompletion,
    this.assignedTo,
  });
}
