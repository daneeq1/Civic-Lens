import 'package:flutter/foundation.dart';

/// Data category types
enum DataCategory {
  demographics('Demographics', 'Population and census data'),
  infrastructure('Infrastructure', 'Roads, utilities, and public facilities'),
  health('Health', 'Healthcare facilities and health statistics'),
  education('Education', 'Schools, enrollment, and literacy rates'),
  economy('Economy', 'Business, employment, and economic indicators'),
  environment('Environment', 'Climate, pollution, and natural resources'),
  governance('Governance', 'Government performance and public services'),
  budget('Budget', 'Public spending and financial data');

  final String name;
  final String description;

  const DataCategory(this.name, this.description);
}

/// Open data set model
class DataSet {
  final String id;
  final String title;
  final String description;
  final DataCategory category;
  final String source;
  final String sourceUrl;
  final DateTime publishedAt;
  final DateTime updatedAt;
  final String format;
  final int downloadCount;
  final String? previewUrl;
  final List<String> tags;
  final String region;
  final String? license;

  DataSet({
    required this.id,
    required this.title,
    required this.description,
    required this.category,
    required this.source,
    required this.sourceUrl,
    required this.publishedAt,
    required this.updatedAt,
    required this.format,
    this.downloadCount = 0,
    this.previewUrl,
    this.tags = const [],
    this.region = 'Ghana',
    this.license = 'Open Government License',
  });

  factory DataSet.fromJson(Map<String, dynamic> json) {
    return DataSet(
      id: json['id'],
      title: json['title'],
      description: json['description'],
      category: DataCategory.values.firstWhere(
        (c) => c.name == json['category'],
        orElse: () => DataCategory.governance,
      ),
      source: json['source'],
      sourceUrl: json['sourceUrl'],
      publishedAt: DateTime.parse(json['publishedAt']),
      updatedAt: DateTime.parse(json['updatedAt']),
      format: json['format'],
      downloadCount: json['downloadCount'] ?? 0,
      previewUrl: json['previewUrl'],
      tags: List<String>.from(json['tags'] ?? []),
      region: json['region'] ?? 'Ghana',
      license: json['license'],
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'title': title,
      'description': description,
      'category': category.name,
      'source': source,
      'sourceUrl': sourceUrl,
      'publishedAt': publishedAt.toIso8601String(),
      'updatedAt': updatedAt.toIso8601String(),
      'format': format,
      'downloadCount': downloadCount,
      'previewUrl': previewUrl,
      'tags': tags,
      'region': region,
      'license': license,
    };
  }
}

/// API endpoint information
class ApiEndpoint {
  final String id;
  final String name;
  final String description;
  final String endpoint;
  final String method;
  final Map<String, String> headers;
  final Map<String, String>? queryParams;
  final String responseFormat;
  final bool requiresAuth;

  ApiEndpoint({
    required this.id,
    required this.name,
    required this.description,
    required this.endpoint,
    this.method = 'GET',
    this.headers = const {},
    this.queryParams,
    this.responseFormat = 'JSON',
    this.requiresAuth = false,
  });
}

/// Service for Open Data Portal functionality
class OpenDataService {
  final List<DataSet> _dataSets = [];
  final List<ApiEndpoint> _endpoints = [];
  bool _isInitialized = false;

  List<DataSet> get dataSets => List.unmodifiable(_dataSets);
  List<ApiEndpoint> get apiEndpoints => List.unmodifiable(_endpoints);
  bool get isInitialized => _isInitialized;

  /// Initialize service with sample data
  Future<void> initialize() async {
    _loadSampleDataSets();
    _loadApiEndpoints();
    _isInitialized = true;
    debugPrint('OpenDataService initialized with ${_dataSets.length} datasets');
  }

  void _loadSampleDataSets() {
    final now = DateTime.now();
    _dataSets.addAll([
      DataSet(
        id: 'ds_population_2024',
        title: 'Ghana Population by Region (2024)',
        description: 'Population estimates for all 16 regions of Ghana, including urban/rural breakdown and gender distribution.',
        category: DataCategory.demographics,
        source: 'Ghana Statistical Service',
        sourceUrl: 'https://statsghana.gov.gh/population',
        publishedAt: now.subtract(const Duration(days: 30)),
        updatedAt: now.subtract(const Duration(days: 5)),
        format: 'CSV, JSON',
        downloadCount: 1250,
        tags: ['population', 'census', 'regions', 'demographics'],
      ),
      DataSet(
        id: 'ds_roads_condition',
        title: 'Road Condition Survey Data',
        description: 'Assessment of road conditions across major highways and district roads, including maintenance status.',
        category: DataCategory.infrastructure,
        source: 'Ghana Highway Authority',
        sourceUrl: 'https://gha.gov.gh/roads',
        publishedAt: now.subtract(const Duration(days: 60)),
        updatedAt: now.subtract(const Duration(days: 15)),
        format: 'GeoJSON, CSV',
        downloadCount: 856,
        tags: ['roads', 'infrastructure', 'highways', 'maintenance'],
      ),
      DataSet(
        id: 'ds_health_facilities',
        title: 'Healthcare Facilities Directory',
        description: 'Complete list of hospitals, clinics, and health centers with location, services, and contact information.',
        category: DataCategory.health,
        source: 'Ghana Health Service',
        sourceUrl: 'https://ghs.gov.gh/facilities',
        publishedAt: now.subtract(const Duration(days: 90)),
        updatedAt: now.subtract(const Duration(days: 7)),
        format: 'JSON, Excel',
        downloadCount: 2100,
        tags: ['healthcare', 'hospitals', 'clinics', 'health'],
      ),
      DataSet(
        id: 'ds_schools_enrollment',
        title: 'School Enrollment Statistics',
        description: 'Primary and secondary school enrollment data by district, including gender ratios and teacher-student ratios.',
        category: DataCategory.education,
        source: 'Ghana Education Service',
        sourceUrl: 'https://ges.gov.gh/statistics',
        publishedAt: now.subtract(const Duration(days: 120)),
        updatedAt: now.subtract(const Duration(days: 30)),
        format: 'CSV, PDF',
        downloadCount: 978,
        tags: ['education', 'schools', 'enrollment', 'students'],
      ),
      DataSet(
        id: 'ds_water_sources',
        title: 'Water Sources and Coverage',
        description: 'Data on potable water access, boreholes, and water supply systems across Ghana.',
        category: DataCategory.infrastructure,
        source: 'Community Water and Sanitation Agency',
        sourceUrl: 'https://cwsa.gov.gh/data',
        publishedAt: now.subtract(const Duration(days: 45)),
        updatedAt: now.subtract(const Duration(days: 10)),
        format: 'GeoJSON, CSV',
        downloadCount: 567,
        tags: ['water', 'sanitation', 'infrastructure', 'utilities'],
      ),
      DataSet(
        id: 'ds_budget_allocation',
        title: 'District Assembly Budget Allocations',
        description: 'Annual budget allocations and expenditure reports for Metropolitan, Municipal, and District Assemblies.',
        category: DataCategory.budget,
        source: 'Ministry of Finance',
        sourceUrl: 'https://mofep.gov.gh/budget',
        publishedAt: now.subtract(const Duration(days: 180)),
        updatedAt: now.subtract(const Duration(days: 60)),
        format: 'PDF, Excel',
        downloadCount: 1450,
        tags: ['budget', 'finance', 'DACF', 'allocations'],
      ),
      DataSet(
        id: 'ds_civic_issues',
        title: 'CivicLens Reported Issues (Anonymized)',
        description: 'Aggregated and anonymized civic issue reports by category, region, and resolution status.',
        category: DataCategory.governance,
        source: 'CivicLens',
        sourceUrl: 'https://api.civiclens.app/opendata',
        publishedAt: now.subtract(const Duration(days: 7)),
        updatedAt: now,
        format: 'JSON, CSV',
        downloadCount: 324,
        tags: ['civic', 'issues', 'reports', 'citizen feedback'],
      ),
      DataSet(
        id: 'ds_air_quality',
        title: 'Air Quality Monitoring Data',
        description: 'Real-time and historical air quality measurements from monitoring stations across major cities.',
        category: DataCategory.environment,
        source: 'Environmental Protection Agency',
        sourceUrl: 'https://epa.gov.gh/air-quality',
        publishedAt: now.subtract(const Duration(days: 14)),
        updatedAt: now.subtract(const Duration(days: 1)),
        format: 'JSON, CSV',
        downloadCount: 432,
        tags: ['environment', 'air quality', 'pollution', 'health'],
      ),
    ]);
  }

  void _loadApiEndpoints() {
    _endpoints.addAll([
      ApiEndpoint(
        id: 'api_issues',
        name: 'Civic Issues API',
        description: 'Access aggregated civic issue data',
        endpoint: '/api/v1/issues',
        responseFormat: 'JSON',
      ),
      ApiEndpoint(
        id: 'api_statistics',
        name: 'Statistics API',
        description: 'Get issue statistics by region and category',
        endpoint: '/api/v1/statistics',
        queryParams: {'region': 'string', 'category': 'string', 'period': 'string'},
        responseFormat: 'JSON',
      ),
      ApiEndpoint(
        id: 'api_trends',
        name: 'Trends API',
        description: 'Issue trends and patterns over time',
        endpoint: '/api/v1/trends',
        queryParams: {'startDate': 'date', 'endDate': 'date'},
        responseFormat: 'JSON',
      ),
    ]);
  }

  /// Search datasets
  List<DataSet> search({
    String? query,
    DataCategory? category,
    String? format,
    String? source,
  }) {
    var results = List<DataSet>.from(_dataSets);

    if (query != null && query.isNotEmpty) {
      final lowerQuery = query.toLowerCase();
      results = results.where((ds) =>
        ds.title.toLowerCase().contains(lowerQuery) ||
        ds.description.toLowerCase().contains(lowerQuery) ||
        ds.tags.any((tag) => tag.toLowerCase().contains(lowerQuery))
      ).toList();
    }

    if (category != null) {
      results = results.where((ds) => ds.category == category).toList();
    }

    if (format != null) {
      results = results.where((ds) => 
        ds.format.toLowerCase().contains(format.toLowerCase())
      ).toList();
    }

    if (source != null) {
      results = results.where((ds) =>
        ds.source.toLowerCase().contains(source.toLowerCase())
      ).toList();
    }

    return results;
  }

  /// Get datasets by category
  List<DataSet> getByCategory(DataCategory category) {
    return _dataSets.where((ds) => ds.category == category).toList();
  }

  /// Get popular datasets
  List<DataSet> getPopular({int limit = 5}) {
    final sorted = List<DataSet>.from(_dataSets)
      ..sort((a, b) => b.downloadCount.compareTo(a.downloadCount));
    return sorted.take(limit).toList();
  }

  /// Get recently updated datasets
  List<DataSet> getRecentlyUpdated({int limit = 5}) {
    final sorted = List<DataSet>.from(_dataSets)
      ..sort((a, b) => b.updatedAt.compareTo(a.updatedAt));
    return sorted.take(limit).toList();
  }

  /// Get dataset by ID
  DataSet? getById(String id) {
    try {
      return _dataSets.firstWhere((ds) => ds.id == id);
    } catch (_) {
      return null;
    }
  }

  /// Get statistics
  Map<String, dynamic> getStatistics() {
    final totalDownloads = _dataSets.fold<int>(
      0, (sum, ds) => sum + ds.downloadCount
    );

    final byCategory = <String, int>{};
    for (final cat in DataCategory.values) {
      byCategory[cat.name] = _dataSets.where((ds) => ds.category == cat).length;
    }

    return {
      'totalDatasets': _dataSets.length,
      'totalDownloads': totalDownloads,
      'byCategory': byCategory,
      'apiEndpoints': _endpoints.length,
    };
  }
}
