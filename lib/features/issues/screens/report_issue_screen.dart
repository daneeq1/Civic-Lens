import 'dart:io';
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:geolocator/geolocator.dart';
import '../../../config/theme/app_colors.dart';
import '../../../config/constants/app_constants.dart';
import '../../../core/providers/auth_provider.dart';
import '../../../core/providers/issue_provider.dart';
import '../../../core/services/location_service.dart';
import '../../../core/services/image_service.dart';
import '../../../core/utils/logger.dart';
import '../../../core/widgets/common_widgets.dart';
import '../../../core/widgets/constituency_selector.dart';
import '../../../core/data/ghana_constituencies.dart';

/// Screen for reporting new civic issues
class ReportIssueScreen extends StatefulWidget {
  const ReportIssueScreen({super.key});

  @override
  State<ReportIssueScreen> createState() => _ReportIssueScreenState();
}

class _ReportIssueScreenState extends State<ReportIssueScreen> {
  final _formKey = GlobalKey<FormState>();
  final _titleController = TextEditingController();
  final _descriptionController = TextEditingController();
  final _locationService = LocationService();
  final _imageService = ImageService();

  String? _selectedCategory;
  Position? _currentLocation;
  String? _address;
  String? _district;
  String? _region;
  String? _selectedRegion;
  String? _selectedConstituency;
  String? _selectedMP;
  List<File> _selectedImages = [];
  bool _isAnonymous = false;
  bool _isLoadingLocation = true;

  @override
  void initState() {
    super.initState();
    _getCurrentLocation();
  }

  @override
  void dispose() {
    _titleController.dispose();
    _descriptionController.dispose();
    super.dispose();
  }

  Future<void> _getCurrentLocation() async {
    setState(() => _isLoadingLocation = true);

    try {
      final position = await _locationService.getCurrentLocation();
      if (position != null) {
        final details = await _locationService.getLocationDetails(
          position.latitude,
          position.longitude,
        );

        setState(() {
          _currentLocation = position;
          _address = details['address'];
          _district = details['district'];
          _region = details['region'];
        });
      }
    } catch (e) {
      AppLogger.error('Error getting location: $e', error: e);
    }

    setState(() => _isLoadingLocation = false);
  }

  /// Update location when a constituency is selected by geocoding the constituency name
  Future<void> _updateLocationForConstituency(String constituency) async {
    setState(() => _isLoadingLocation = true);

    try {
      // Geocode the constituency name to get coordinates
      final location = await _locationService.getCoordinatesFromAddress(
        '$constituency, $_selectedRegion, Ghana',
      );

      if (location != null && mounted) {
        setState(() {
          _currentLocation = Position(
            latitude: location.latitude,
            longitude: location.longitude,
            timestamp: DateTime.now(),
            accuracy: 0,
            altitude: 0,
            altitudeAccuracy: 0,
            heading: 0,
            headingAccuracy: 0,
            speed: 0,
            speedAccuracy: 0,
          );
          _address = '$constituency, $_selectedRegion, Ghana';
          _district = constituency;
          _region = _selectedRegion;
          _isLoadingLocation = false;
        });
      } else {
        // Fallback to region coordinates if geocoding fails
        final regionCoords = RegionCoordinates.getCoordinates(_selectedRegion!);
        if (regionCoords != null && mounted) {
          _updateLocationFromCoordinates(regionCoords);
        }
      }
    } catch (e) {
      AppLogger.error('Error geocoding constituency: $e', error: e);
      setState(() => _isLoadingLocation = false);
    }
  }

  /// Update location from region coordinates
  void _updateLocationFromCoordinates(RegionCoordinates coordinates) {
    setState(() {
      _currentLocation = Position(
        latitude: coordinates.latitude,
        longitude: coordinates.longitude,
        timestamp: DateTime.now(),
        accuracy: 0,
        altitude: 0,
        altitudeAccuracy: 0,
        heading: 0,
        headingAccuracy: 0,
        speed: 0,
        speedAccuracy: 0,
      );
      _isLoadingLocation = true;
    });

    // Get address for the coordinates
    _locationService
        .getLocationDetails(coordinates.latitude, coordinates.longitude)
        .then((details) {
          if (mounted) {
            setState(() {
              _address = details['address'] ?? '$_selectedRegion, Ghana';
              _district = details['district'];
              _region = _selectedRegion;
              _isLoadingLocation = false;
            });
          }
        });
  }

  Future<void> _pickImage(ImageSource source) async {
    if (_selectedImages.length >= AppConstants.maxImagesPerIssue) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(
            'Maximum ${AppConstants.maxImagesPerIssue} images allowed',
          ),
          backgroundColor: AppColors.warning,
        ),
      );
      return;
    }

    File? image;
    if (source == ImageSource.camera) {
      image = await _imageService.pickImageFromCamera();
    } else {
      image = await _imageService.pickImageFromGallery();
    }

    if (image != null) {
      final error = _imageService.validateImage(image);
      if (error != null) {
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(content: Text(error), backgroundColor: AppColors.error),
          );
        }
        return;
      }

      setState(() => _selectedImages.add(image!));
    }
  }

  void _removeImage(int index) {
    setState(() => _selectedImages.removeAt(index));
  }

  Future<void> _submitReport() async {
    if (!_formKey.currentState!.validate()) return;

    if (_selectedCategory == null) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Please select a category'),
          backgroundColor: AppColors.error,
        ),
      );
      return;
    }

    if (_selectedRegion == null || _selectedConstituency == null) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Please select your region and constituency'),
          backgroundColor: AppColors.error,
        ),
      );
      return;
    }

    if (_currentLocation == null) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text(
            'Location is required. Please enable location services.',
          ),
          backgroundColor: AppColors.error,
        ),
      );
      return;
    }

    final user = context.read<AuthProvider>().user;
    if (user == null) return;

    final issueProvider = context.read<IssueProvider>();

    final issueId = await issueProvider.createIssue(
      title: _titleController.text.trim(),
      description: _descriptionController.text.trim(),
      category: _selectedCategory!,
      reporterId: user.id,
      reporterName: user.displayName,
      latitude: _currentLocation!.latitude,
      longitude: _currentLocation!.longitude,
      address: _address,
      district: _district,
      region: _selectedRegion,
      constituency: _selectedConstituency,
      mp: _selectedMP,
      images: _selectedImages,
      isAnonymous: _isAnonymous,
    );

    if (issueId != null && mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Issue reported successfully!'),
          backgroundColor: AppColors.success,
        ),
      );
      Navigator.pop(context);
    } else if (mounted && issueProvider.error != null) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(issueProvider.error!),
          backgroundColor: AppColors.error,
        ),
      );
    }
  }

  /// Build the card showing responsible officials
  Widget _buildResponsibleOfficialsCard() {
    // Get regional minister
    Map<String, String>? regionalMinister;
    if (_selectedRegion != null) {
      // Remove " Region" suffix if present for lookup
      final regionKey = _selectedRegion!.replaceAll(' Region', '');
      regionalMinister = AppConstants.getRegionalMinister(regionKey);
    }

    // Get cabinet minister for category
    Map<String, dynamic>? cabinetMinister;
    if (_selectedCategory != null) {
      cabinetMinister = AppConstants.getPrimaryCabinetMinisterForCategory(
        _selectedCategory,
      );
    }

    // Get MPs for the region
    List<Map<String, String>> regionMPs = [];
    if (_selectedRegion != null) {
      regionMPs = GhanaConstituencies.getMPsForRegion(_selectedRegion!);
    }

    // Get selected constituency MP
    Map<String, String>? selectedMPInfo;
    if (_selectedConstituency != null) {
      selectedMPInfo = GhanaConstituencies.getConstituencyWithMP(
        _selectedConstituency!,
      );
    }

    if (regionalMinister == null &&
        cabinetMinister == null &&
        regionMPs.isEmpty) {
      return const SizedBox.shrink();
    }

    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: AppColors.primary.withValues(alpha: 0.05),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: AppColors.primary.withValues(alpha: 0.2)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Icon(Icons.people_alt, color: AppColors.primary, size: 20),
              const SizedBox(width: 8),
              Text(
                'Responsible Officials',
                style: Theme.of(context).textTheme.titleMedium?.copyWith(
                  color: AppColors.primary,
                  fontWeight: FontWeight.bold,
                ),
              ),
            ],
          ),
          const SizedBox(height: 4),
          Text(
            'Your issue will be directed to these officials',
            style: Theme.of(
              context,
            ).textTheme.bodySmall?.copyWith(color: Colors.grey[600]),
          ),
          const SizedBox(height: 16),

          // Regional Minister
          if (regionalMinister != null) ...[
            _buildOfficialTile(
              icon: Icons.account_balance,
              title: 'Regional Minister',
              name: regionalMinister['name'] ?? 'Unknown',
              subtitle: regionalMinister['title'] ?? _selectedRegion,
              party: regionalMinister['party'],
            ),
            const SizedBox(height: 12),
          ],

          // Cabinet Minister (Sector Minister)
          if (cabinetMinister != null) ...[
            _buildOfficialTile(
              icon: Icons.business_center,
              title: 'Sector Minister',
              name: cabinetMinister['name'] ?? 'Unknown',
              subtitle: cabinetMinister['title'] ?? cabinetMinister['ministry'],
              description: cabinetMinister['description'],
            ),
            const SizedBox(height: 12),
          ],

          // Selected Constituency MP
          if (selectedMPInfo != null) ...[
            _buildOfficialTile(
              icon: Icons.person,
              title: 'Member of Parliament',
              name: selectedMPInfo['mp'] ?? 'Unknown',
              subtitle: '${selectedMPInfo['constituency']} Constituency',
              party: selectedMPInfo['party'],
            ),
          ] else if (regionMPs.isNotEmpty && _selectedRegion != null) ...[
            // Show MPs in the region (collapsed)
            ExpansionTile(
              tilePadding: EdgeInsets.zero,
              childrenPadding: const EdgeInsets.only(top: 8),
              leading: CircleAvatar(
                backgroundColor: AppColors.primary.withValues(alpha: 0.1),
                radius: 18,
                child: Icon(Icons.groups, color: AppColors.primary, size: 18),
              ),
              title: Text(
                'Members of Parliament',
                style: Theme.of(
                  context,
                ).textTheme.bodyMedium?.copyWith(fontWeight: FontWeight.w600),
              ),
              subtitle: Text(
                '${regionMPs.length} MPs in ${_selectedRegion}',
                style: Theme.of(context).textTheme.bodySmall,
              ),
              children: regionMPs.take(5).map((mp) {
                return Padding(
                  padding: const EdgeInsets.only(bottom: 8),
                  child: Row(
                    children: [
                      const SizedBox(width: 40),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              mp['name'] ?? '',
                              style: Theme.of(context).textTheme.bodySmall
                                  ?.copyWith(fontWeight: FontWeight.w500),
                            ),
                            Text(
                              '${mp['constituency']} (${mp['party']})',
                              style: Theme.of(context).textTheme.bodySmall
                                  ?.copyWith(
                                    color: Colors.grey[600],
                                    fontSize: 11,
                                  ),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                );
              }).toList(),
            ),
          ],
        ],
      ),
    );
  }

  /// Build an official tile widget
  Widget _buildOfficialTile({
    required IconData icon,
    required String title,
    required String name,
    String? subtitle,
    String? party,
    String? description,
  }) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        CircleAvatar(
          backgroundColor: AppColors.primary.withValues(alpha: 0.1),
          radius: 18,
          child: Icon(icon, color: AppColors.primary, size: 18),
        ),
        const SizedBox(width: 12),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                title,
                style: Theme.of(context).textTheme.bodySmall?.copyWith(
                  color: Colors.grey[600],
                  fontSize: 11,
                ),
              ),
              const SizedBox(height: 2),
              Row(
                children: [
                  Expanded(
                    child: Text(
                      name,
                      style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ),
                  if (party != null)
                    Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 8,
                        vertical: 2,
                      ),
                      decoration: BoxDecoration(
                        color: _getPartyColor(party).withValues(alpha: 0.15),
                        borderRadius: BorderRadius.circular(12),
                      ),
                      child: Text(
                        party,
                        style: TextStyle(
                          fontSize: 10,
                          fontWeight: FontWeight.bold,
                          color: _getPartyColor(party),
                        ),
                      ),
                    ),
                ],
              ),
              if (subtitle != null) ...[
                const SizedBox(height: 2),
                Text(
                  subtitle,
                  style: Theme.of(
                    context,
                  ).textTheme.bodySmall?.copyWith(color: Colors.grey[700]),
                ),
              ],
              if (description != null) ...[
                const SizedBox(height: 4),
                Text(
                  description,
                  style: Theme.of(context).textTheme.bodySmall?.copyWith(
                    color: Colors.grey[500],
                    fontStyle: FontStyle.italic,
                    fontSize: 11,
                  ),
                ),
              ],
            ],
          ),
        ),
      ],
    );
  }

  /// Get color for party badge
  Color _getPartyColor(String party) {
    switch (party.toUpperCase()) {
      case 'NPP':
        return const Color(0xFF1E40AF); // Blue
      case 'NDC':
        return const Color(0xFF059669); // Green
      case 'CPP':
        return const Color(0xFFDC2626); // Red
      default:
        return Colors.grey;
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Report Issue')),
      body: Form(
        key: _formKey,
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Category selection
              Text(
                'Category *',
                style: Theme.of(context).textTheme.titleMedium,
              ),
              const SizedBox(height: 8),
              Wrap(
                spacing: 8,
                runSpacing: 8,
                children: AppConstants.issueCategories.map((category) {
                  return CategoryChip(
                    category: category,
                    selected: _selectedCategory == category,
                    onTap: () {
                      setState(() => _selectedCategory = category);
                    },
                  );
                }).toList(),
              ),
              const SizedBox(height: 24),

              // Title
              TextFormField(
                controller: _titleController,
                textCapitalization: TextCapitalization.sentences,
                decoration: const InputDecoration(
                  labelText: 'Issue Title *',
                  hintText: 'Brief description of the issue',
                  prefixIcon: Icon(Icons.title),
                ),
                validator: (value) {
                  if (value == null || value.isEmpty) {
                    return 'Please enter a title';
                  }
                  if (value.length < AppConstants.minTitleLength) {
                    return 'Title must be at least ${AppConstants.minTitleLength} characters';
                  }
                  return null;
                },
                maxLength: AppConstants.maxTitleLength,
              ),
              const SizedBox(height: 16),

              // Description
              TextFormField(
                controller: _descriptionController,
                textCapitalization: TextCapitalization.sentences,
                maxLines: 4,
                decoration: const InputDecoration(
                  labelText: 'Description *',
                  hintText: 'Provide detailed information about the issue',
                  prefixIcon: Icon(Icons.description),
                  alignLabelWithHint: true,
                ),
                validator: (value) {
                  if (value == null || value.isEmpty) {
                    return 'Please enter a description';
                  }
                  if (value.length < AppConstants.minDescriptionLength) {
                    return 'Description must be at least ${AppConstants.minDescriptionLength} characters';
                  }
                  return null;
                },
                maxLength: AppConstants.maxDescriptionLength,
              ),
              const SizedBox(height: 24),

              // Region & Constituency Selection
              ConstituencySelector(
                initialRegion: _selectedRegion,
                initialConstituency: _selectedConstituency,
                isRequired: true,
                showMPInfo: true,
                onRegionChanged: (region) {
                  setState(() {
                    _selectedRegion = region;
                    _selectedConstituency = null;
                    _selectedMP = null;
                  });
                },
                onConstituencyChanged: (constituency) {
                  setState(() {
                    _selectedConstituency = constituency;
                    if (constituency != null) {
                      _selectedMP = GhanaConstituencies.getMPForConstituency(
                        constituency,
                      );
                      // Geocode the constituency to get its location
                      _updateLocationForConstituency(constituency);
                    } else {
                      _selectedMP = null;
                    }
                  });
                },
                onLocationChanged: (coordinates) {
                  // Update location when region is selected (fallback if no constituency selected)
                  if (coordinates != null && _selectedConstituency == null) {
                    _updateLocationFromCoordinates(coordinates);
                  }
                },
              ),

              // Show responsible officials when region and category are selected
              if (_selectedRegion != null || _selectedCategory != null) ...[
                const SizedBox(height: 24),
                _buildResponsibleOfficialsCard(),
              ],

              const SizedBox(height: 24),

              // Location
              Text(
                'Location *',
                style: Theme.of(context).textTheme.titleMedium,
              ),
              const SizedBox(height: 8),
              Container(
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  color: AppColors.inputBackground,
                  borderRadius: BorderRadius.circular(8),
                  border: Border.all(color: AppColors.inputBorder),
                ),
                child: _isLoadingLocation
                    ? const Row(
                        children: [
                          SizedBox(
                            width: 20,
                            height: 20,
                            child: CircularProgressIndicator(strokeWidth: 2),
                          ),
                          SizedBox(width: 12),
                          Text('Getting your location...'),
                        ],
                      )
                    : Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Row(
                            children: [
                              const Icon(
                                Icons.location_on,
                                color: AppColors.primary,
                              ),
                              const SizedBox(width: 8),
                              Expanded(
                                child: Text(
                                  _address ?? 'Location not available',
                                  style: Theme.of(context).textTheme.bodyMedium,
                                ),
                              ),
                              IconButton(
                                icon: const Icon(Icons.refresh),
                                onPressed: _getCurrentLocation,
                                tooltip: 'Refresh location',
                              ),
                            ],
                          ),
                          if (_district != null || _region != null) ...[
                            const SizedBox(height: 8),
                            Text(
                              [
                                _district,
                                _region,
                              ].where((e) => e != null).join(', '),
                              style: Theme.of(context).textTheme.bodySmall,
                            ),
                          ],
                        ],
                      ),
              ),
              const SizedBox(height: 24),

              // Photos
              Text(
                'Photos (Optional)',
                style: Theme.of(context).textTheme.titleMedium,
              ),
              const SizedBox(height: 8),
              Text(
                'Add up to ${AppConstants.maxImagesPerIssue} photos to help describe the issue',
                style: Theme.of(context).textTheme.bodySmall,
              ),
              const SizedBox(height: 12),

              // Selected images
              if (_selectedImages.isNotEmpty) ...[
                SizedBox(
                  height: 100,
                  child: ListView.builder(
                    scrollDirection: Axis.horizontal,
                    itemCount: _selectedImages.length,
                    itemBuilder: (context, index) {
                      return Container(
                        width: 100,
                        height: 100,
                        margin: const EdgeInsets.only(right: 8),
                        child: Stack(
                          children: [
                            ClipRRect(
                              borderRadius: BorderRadius.circular(8),
                              child: Image.file(
                                _selectedImages[index],
                                fit: BoxFit.cover,
                                width: 100,
                                height: 100,
                              ),
                            ),
                            Positioned(
                              top: 4,
                              right: 4,
                              child: GestureDetector(
                                onTap: () => _removeImage(index),
                                child: Container(
                                  padding: const EdgeInsets.all(4),
                                  decoration: const BoxDecoration(
                                    color: Colors.black54,
                                    shape: BoxShape.circle,
                                  ),
                                  child: const Icon(
                                    Icons.close,
                                    size: 16,
                                    color: Colors.white,
                                  ),
                                ),
                              ),
                            ),
                          ],
                        ),
                      );
                    },
                  ),
                ),
                const SizedBox(height: 12),
              ],

              // Add photo buttons
              Row(
                children: [
                  Expanded(
                    child: OutlinedButton.icon(
                      onPressed: () => _pickImage(ImageSource.camera),
                      icon: const Icon(Icons.camera_alt),
                      label: const Text('Camera'),
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: OutlinedButton.icon(
                      onPressed: () => _pickImage(ImageSource.gallery),
                      icon: const Icon(Icons.photo_library),
                      label: const Text('Gallery'),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 24),

              // Anonymous toggle
              SwitchListTile(
                contentPadding: EdgeInsets.zero,
                title: const Text('Report Anonymously'),
                subtitle: const Text('Your name will not be shown publicly'),
                value: _isAnonymous,
                onChanged: (value) {
                  setState(() => _isAnonymous = value);
                },
              ),
              const SizedBox(height: 24),

              // Submit button
              Consumer<IssueProvider>(
                builder: (context, provider, _) {
                  return PrimaryButton(
                    text: 'Submit Report',
                    icon: Icons.send,
                    onPressed: _submitReport,
                    isLoading: provider.isSubmitting,
                  );
                },
              ),
              const SizedBox(height: 32),
            ],
          ),
        ),
      ),
    );
  }
}

enum ImageSource { camera, gallery }
