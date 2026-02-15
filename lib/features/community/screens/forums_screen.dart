import 'package:flutter/material.dart';
import '../../../config/theme/app_colors.dart';
import '../../../core/widgets/common_widgets.dart';

/// Community Forums screen for verified discussions
class ForumsScreen extends StatefulWidget {
  const ForumsScreen({super.key});

  @override
  State<ForumsScreen> createState() => _ForumsScreenState();
}

class _ForumsScreenState extends State<ForumsScreen>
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
        title: const Text('Community Forums'),
        bottom: TabBar(
          controller: _tabController,
          tabs: const [
            Tab(text: 'All Topics'),
            Tab(text: 'My District'),
            Tab(text: 'Following'),
          ],
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.search),
            onPressed: () {},
          ),
        ],
      ),
      body: TabBarView(
        controller: _tabController,
        children: [
          _buildForumList('all'),
          _buildForumList('district'),
          _buildForumList('following'),
        ],
      ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () => _showCreateTopicSheet(context),
        icon: const Icon(Icons.add),
        label: const Text('New Topic'),
      ),
    );
  }

  Widget _buildForumList(String filter) {
    final topics = _getMockTopics(filter);

    if (topics.isEmpty) {
      return const EmptyState(
        title: 'No Topics Yet',
        message: 'Be the first to start a discussion!',
        icon: Icons.forum,
      );
    }

    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: topics.length,
      itemBuilder: (context, index) {
        return _buildTopicCard(topics[index]);
      },
    );
  }

  Widget _buildTopicCard(ForumTopic topic) {
    return Card(
      margin: const EdgeInsets.only(bottom: 12),
      child: InkWell(
        onTap: () => _openTopic(topic),
        borderRadius: BorderRadius.circular(12),
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Header
              Row(
                children: [
                  CircleAvatar(
                    radius: 20,
                    backgroundColor: AppColors.primary.withValues(alpha: 0.1),
                    child: Text(
                      topic.authorName[0],
                      style: TextStyle(
                        color: AppColors.primary,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          children: [
                            Text(
                              topic.authorName,
                              style: const TextStyle(fontWeight: FontWeight.w500),
                            ),
                            if (topic.isVerified) ...[
                              const SizedBox(width: 4),
                              Icon(Icons.verified, size: 16, color: AppColors.primary),
                            ],
                          ],
                        ),
                        Text(
                          '${topic.district} • ${_formatTime(topic.createdAt)}',
                          style: TextStyle(fontSize: 12, color: Colors.grey[600]),
                        ),
                      ],
                    ),
                  ),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                    decoration: BoxDecoration(
                      color: _getCategoryColor(topic.category).withValues(alpha: 0.1),
                      borderRadius: BorderRadius.circular(4),
                    ),
                    child: Text(
                      topic.category,
                      style: TextStyle(
                        fontSize: 10,
                        color: _getCategoryColor(topic.category),
                        fontWeight: FontWeight.w500,
                      ),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 12),

              // Title
              Text(
                topic.title,
                style: const TextStyle(
                  fontSize: 16,
                  fontWeight: FontWeight.bold,
                ),
              ),
              const SizedBox(height: 8),

              // Preview
              Text(
                topic.preview,
                style: TextStyle(color: Colors.grey[700]),
                maxLines: 2,
                overflow: TextOverflow.ellipsis,
              ),
              const SizedBox(height: 12),

              // Tags
              if (topic.tags.isNotEmpty) ...[
                Wrap(
                  spacing: 6,
                  children: topic.tags.map((tag) {
                    return Container(
                      padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                      decoration: BoxDecoration(
                        color: Colors.grey[200],
                        borderRadius: BorderRadius.circular(4),
                      ),
                      child: Text(
                        '#$tag',
                        style: TextStyle(fontSize: 11, color: Colors.grey[700]),
                      ),
                    );
                  }).toList(),
                ),
                const SizedBox(height: 12),
              ],

              // Stats
              Row(
                children: [
                  _buildStatIcon(Icons.visibility, '${topic.views}'),
                  const SizedBox(width: 16),
                  _buildStatIcon(Icons.comment, '${topic.replies}'),
                  const SizedBox(width: 16),
                  _buildStatIcon(Icons.thumb_up, '${topic.likes}'),
                  const Spacer(),
                  if (topic.isPinned)
                    const Icon(Icons.push_pin, size: 16, color: Colors.orange),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildStatIcon(IconData icon, String count) {
    return Row(
      children: [
        Icon(icon, size: 16, color: Colors.grey[600]),
        const SizedBox(width: 4),
        Text(
          count,
          style: TextStyle(fontSize: 12, color: Colors.grey[600]),
        ),
      ],
    );
  }

  Color _getCategoryColor(String category) {
    switch (category.toLowerCase()) {
      case 'infrastructure':
        return Colors.orange;
      case 'sanitation':
        return Colors.green;
      case 'safety':
        return Colors.red;
      case 'education':
        return Colors.purple;
      case 'general':
        return Colors.blue;
      default:
        return AppColors.primary;
    }
  }

  String _formatTime(DateTime time) {
    final diff = DateTime.now().difference(time);
    if (diff.inMinutes < 60) return '${diff.inMinutes}m ago';
    if (diff.inHours < 24) return '${diff.inHours}h ago';
    return '${diff.inDays}d ago';
  }

  void _openTopic(ForumTopic topic) {
    Navigator.push(
      context,
      MaterialPageRoute(
        builder: (context) => _TopicDetailScreen(topic: topic),
      ),
    );
  }

  void _showCreateTopicSheet(BuildContext context) {
    // User is available via context.read if needed
    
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
              'Start a Discussion',
              style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 20),
            TextFormField(
              decoration: const InputDecoration(
                labelText: 'Topic Title',
                hintText: 'What would you like to discuss?',
              ),
            ),
            const SizedBox(height: 16),
            DropdownButtonFormField<String>(
              decoration: const InputDecoration(
                labelText: 'Category',
              ),
              items: ['General', 'Infrastructure', 'Sanitation', 'Safety', 'Education']
                  .map((c) => DropdownMenuItem(value: c, child: Text(c)))
                  .toList(),
              onChanged: (value) {},
            ),
            const SizedBox(height: 16),
            TextFormField(
              maxLines: 4,
              decoration: const InputDecoration(
                labelText: 'Your Message',
                hintText: 'Share your thoughts or ask a question...',
                alignLabelWithHint: true,
              ),
            ),
            const SizedBox(height: 24),
            ElevatedButton(
              onPressed: () {
                Navigator.pop(context);
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(content: Text('Topic created successfully!')),
                );
              },
              child: const Text('Post Topic'),
            ),
            const SizedBox(height: 24),
          ],
        ),
      ),
    );
  }

  List<ForumTopic> _getMockTopics(String filter) {
    return [
      ForumTopic(
        id: '1',
        title: 'How can we improve waste collection in Osu?',
        preview: 'I\'ve noticed that garbage collection has been inconsistent in our area. What solutions have worked in other communities?',
        authorName: 'Kwame Mensah',
        district: 'Accra Metro',
        category: 'Sanitation',
        views: 156,
        replies: 23,
        likes: 45,
        isVerified: true,
        isPinned: true,
        tags: ['waste', 'community', 'solutions'],
        createdAt: DateTime.now().subtract(const Duration(hours: 2)),
      ),
      ForumTopic(
        id: '2',
        title: 'Street lighting needed on Ring Road',
        preview: 'The section between Danquah Circle and 37 has no street lights. This has led to safety concerns especially at night.',
        authorName: 'Ama Darko',
        district: 'Accra Metro',
        category: 'Infrastructure',
        views: 89,
        replies: 12,
        likes: 28,
        isVerified: true,
        isPinned: false,
        tags: ['streetlights', 'safety'],
        createdAt: DateTime.now().subtract(const Duration(hours: 5)),
      ),
      ForumTopic(
        id: '3',
        title: 'Organizing community clean-up drive',
        preview: 'Who wants to join a weekend clean-up initiative? Let\'s come together and make our neighborhood cleaner.',
        authorName: 'Kofi Asante',
        district: 'Tema Metro',
        category: 'General',
        views: 234,
        replies: 45,
        likes: 78,
        isVerified: false,
        isPinned: false,
        tags: ['cleanup', 'volunteer', 'community'],
        createdAt: DateTime.now().subtract(const Duration(days: 1)),
      ),
      ForumTopic(
        id: '4',
        title: 'School safety concerns at local JHS',
        preview: 'Parents are worried about traffic during school hours. Can we discuss traffic calming measures?',
        authorName: 'Efua Mensah',
        district: 'Kumasi Metro',
        category: 'Education',
        views: 67,
        replies: 18,
        likes: 32,
        isVerified: true,
        isPinned: false,
        tags: ['school', 'traffic', 'children'],
        createdAt: DateTime.now().subtract(const Duration(days: 2)),
      ),
    ];
  }
}

class ForumTopic {
  final String id;
  final String title;
  final String preview;
  final String authorName;
  final String district;
  final String category;
  final int views;
  final int replies;
  final int likes;
  final bool isVerified;
  final bool isPinned;
  final List<String> tags;
  final DateTime createdAt;

  ForumTopic({
    required this.id,
    required this.title,
    required this.preview,
    required this.authorName,
    required this.district,
    required this.category,
    required this.views,
    required this.replies,
    required this.likes,
    required this.isVerified,
    required this.isPinned,
    required this.tags,
    required this.createdAt,
  });
}

class _TopicDetailScreen extends StatelessWidget {
  final ForumTopic topic;

  const _TopicDetailScreen({required this.topic});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Discussion'),
        actions: [
          IconButton(icon: const Icon(Icons.share), onPressed: () {}),
          IconButton(icon: const Icon(Icons.more_vert), onPressed: () {}),
        ],
      ),
      body: Column(
        children: [
          Expanded(
            child: SingleChildScrollView(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  // Original post
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                    decoration: BoxDecoration(
                      color: _getCategoryColor(topic.category).withValues(alpha: 0.1),
                      borderRadius: BorderRadius.circular(4),
                    ),
                    child: Text(
                      topic.category,
                      style: TextStyle(
                        fontSize: 12,
                        color: _getCategoryColor(topic.category),
                        fontWeight: FontWeight.w500,
                      ),
                    ),
                  ),
                  const SizedBox(height: 12),
                  Text(
                    topic.title,
                    style: const TextStyle(
                      fontSize: 22,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  const SizedBox(height: 16),
                  Row(
                    children: [
                      CircleAvatar(
                        backgroundColor: AppColors.primary.withValues(alpha: 0.1),
                        child: Text(topic.authorName[0]),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Row(
                              children: [
                                Text(
                                  topic.authorName,
                                  style: const TextStyle(fontWeight: FontWeight.w500),
                                ),
                                if (topic.isVerified) ...[
                                  const SizedBox(width: 4),
                                  Icon(Icons.verified, size: 16, color: AppColors.primary),
                                ],
                              ],
                            ),
                            Text(
                              topic.district,
                              style: TextStyle(fontSize: 12, color: Colors.grey[600]),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 20),
                  Text(
                    topic.preview,
                    style: const TextStyle(fontSize: 16, height: 1.6),
                  ),
                  const SizedBox(height: 20),
                  Row(
                    children: [
                      OutlinedButton.icon(
                        onPressed: () {},
                        icon: const Icon(Icons.thumb_up_outlined, size: 18),
                        label: Text('${topic.likes}'),
                      ),
                      const SizedBox(width: 8),
                      OutlinedButton.icon(
                        onPressed: () {},
                        icon: const Icon(Icons.share, size: 18),
                        label: const Text('Share'),
                      ),
                    ],
                  ),
                  const SizedBox(height: 24),
                  const Divider(),
                  const SizedBox(height: 16),
                  Text(
                    'Replies (${topic.replies})',
                    style: const TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  const SizedBox(height: 16),
                  // Mock replies
                  _buildReply(
                    'Ama Serwaa',
                    'I completely agree! We should organize a community meeting to discuss this.',
                    '2h ago',
                    true,
                  ),
                  _buildReply(
                    'Kofi Boateng',
                    'Has anyone contacted the assembly member about this issue?',
                    '1h ago',
                    false,
                  ),
                ],
              ),
            ),
          ),
          // Reply input
          Container(
            padding: EdgeInsets.only(
              left: 16,
              right: 16,
              top: 12,
              bottom: MediaQuery.of(context).padding.bottom + 12,
            ),
            decoration: BoxDecoration(
              color: Colors.white,
              boxShadow: [
                BoxShadow(
                  color: Colors.black.withValues(alpha: 0.05),
                  blurRadius: 10,
                  offset: const Offset(0, -5),
                ),
              ],
            ),
            child: Row(
              children: [
                Expanded(
                  child: TextField(
                    decoration: InputDecoration(
                      hintText: 'Add a reply...',
                      border: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(24),
                      ),
                      contentPadding: const EdgeInsets.symmetric(
                        horizontal: 16,
                        vertical: 8,
                      ),
                    ),
                  ),
                ),
                const SizedBox(width: 8),
                IconButton(
                  onPressed: () {},
                  icon: Icon(Icons.send, color: AppColors.primary),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildReply(String author, String content, String time, bool isVerified) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 16),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          CircleAvatar(
            radius: 18,
            backgroundColor: Colors.grey[200],
            child: Text(
              author[0],
              style: const TextStyle(fontSize: 14),
            ),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Text(
                      author,
                      style: const TextStyle(fontWeight: FontWeight.w500),
                    ),
                    if (isVerified) ...[
                      const SizedBox(width: 4),
                      Icon(Icons.verified, size: 14, color: AppColors.primary),
                    ],
                    const SizedBox(width: 8),
                    Text(
                      time,
                      style: TextStyle(fontSize: 12, color: Colors.grey[600]),
                    ),
                  ],
                ),
                const SizedBox(height: 4),
                Text(content),
                const SizedBox(height: 8),
                Row(
                  children: [
                    InkWell(
                      onTap: () {},
                      child: Text(
                        'Like',
                        style: TextStyle(fontSize: 12, color: Colors.grey[600]),
                      ),
                    ),
                    const SizedBox(width: 16),
                    InkWell(
                      onTap: () {},
                      child: Text(
                        'Reply',
                        style: TextStyle(fontSize: 12, color: Colors.grey[600]),
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Color _getCategoryColor(String category) {
    switch (category.toLowerCase()) {
      case 'infrastructure':
        return Colors.orange;
      case 'sanitation':
        return Colors.green;
      case 'safety':
        return Colors.red;
      case 'education':
        return Colors.purple;
      case 'general':
        return Colors.blue;
      default:
        return AppColors.primary;
    }
  }
}
