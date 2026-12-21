import 'package:flutter/material.dart';
import '../../config/theme/app_colors.dart';
import '../data/ghana_constituencies.dart';

/// A widget for selecting Region and Constituency with MP display
class ConstituencySelector extends StatefulWidget {
  final String? initialRegion;
  final String? initialConstituency;
  final ValueChanged<String?> onRegionChanged;
  final ValueChanged<String?> onConstituencyChanged;
  final void Function(RegionCoordinates?)? onLocationChanged;
  final bool showMPInfo;
  final bool isRequired;

  const ConstituencySelector({
    super.key,
    this.initialRegion,
    this.initialConstituency,
    required this.onRegionChanged,
    required this.onConstituencyChanged,
    this.onLocationChanged,
    this.showMPInfo = true,
    this.isRequired = false,
  });

  @override
  State<ConstituencySelector> createState() => _ConstituencySelectorState();
}

class _ConstituencySelectorState extends State<ConstituencySelector> {
  String? _selectedRegion;
  String? _selectedConstituency;
  List<String> _availableConstituencies = [];

  @override
  void initState() {
    super.initState();
    _selectedRegion = widget.initialRegion;
    _selectedConstituency = widget.initialConstituency;
    if (_selectedRegion != null) {
      _availableConstituencies =
          GhanaConstituencies.getConstituencyNamesForRegion(_selectedRegion!);
    }
  }

  void _onRegionSelected(String? region) {
    setState(() {
      _selectedRegion = region;
      _selectedConstituency = null;
      _availableConstituencies = region != null
          ? GhanaConstituencies.getConstituencyNamesForRegion(region)
          : [];
    });
    widget.onRegionChanged(region);
    widget.onConstituencyChanged(null);

    // Notify about location change for map update
    if (widget.onLocationChanged != null && region != null) {
      final coordinates = RegionCoordinates.getCoordinates(region);
      widget.onLocationChanged!(coordinates);
    }
  }

  void _onConstituencySelected(String? constituency) {
    setState(() {
      _selectedConstituency = constituency;
    });
    widget.onConstituencyChanged(constituency);
  }

  @override
  Widget build(BuildContext context) {
    final mp = _selectedConstituency != null
        ? GhanaConstituencies.getMPForConstituency(_selectedConstituency!)
        : null;
    final party = _selectedConstituency != null
        ? GhanaConstituencies.getPartyForConstituency(_selectedConstituency!)
        : null;

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        // Region Dropdown
        Text(
          'Region ${widget.isRequired ? '*' : ''}',
          style: Theme.of(context).textTheme.titleMedium,
        ),
        const SizedBox(height: 8),
        DropdownButtonFormField<String>(
          initialValue: _selectedRegion,
          decoration: InputDecoration(
            hintText: 'Select your region',
            prefixIcon: const Icon(Icons.map_outlined),
            border: OutlineInputBorder(borderRadius: BorderRadius.circular(8)),
            filled: true,
            fillColor: AppColors.inputBackground,
          ),
          items: GhanaConstituencies.regionNames.map((region) {
            return DropdownMenuItem(
              value: region,
              child: Text(region, overflow: TextOverflow.ellipsis),
            );
          }).toList(),
          onChanged: _onRegionSelected,
          validator: widget.isRequired
              ? (value) {
                  if (value == null || value.isEmpty) {
                    return 'Please select a region';
                  }
                  return null;
                }
              : null,
          isExpanded: true,
        ),
        const SizedBox(height: 16),

        // Constituency Dropdown
        Text(
          'Constituency ${widget.isRequired ? '*' : ''}',
          style: Theme.of(context).textTheme.titleMedium,
        ),
        const SizedBox(height: 8),
        DropdownButtonFormField<String>(
          initialValue: _selectedConstituency,
          decoration: InputDecoration(
            hintText: _selectedRegion == null
                ? 'Select a region first'
                : 'Select your constituency',
            prefixIcon: const Icon(Icons.location_city_outlined),
            border: OutlineInputBorder(borderRadius: BorderRadius.circular(8)),
            filled: true,
            fillColor: AppColors.inputBackground,
          ),
          items: _availableConstituencies.map((constituency) {
            return DropdownMenuItem(
              value: constituency,
              child: Text(constituency, overflow: TextOverflow.ellipsis),
            );
          }).toList(),
          onChanged: _selectedRegion != null ? _onConstituencySelected : null,
          validator: widget.isRequired
              ? (value) {
                  if (value == null || value.isEmpty) {
                    return 'Please select a constituency';
                  }
                  return null;
                }
              : null,
          isExpanded: true,
        ),

        // MP Info Card
        if (widget.showMPInfo &&
            _selectedConstituency != null &&
            mp != null &&
            mp.trim().isNotEmpty) ...[
          const SizedBox(height: 16),
          Container(
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(
              color: AppColors.primary.withValues(alpha: 0.1),
              borderRadius: BorderRadius.circular(8),
              border: Border.all(
                color: AppColors.primary.withValues(alpha: 0.3),
              ),
            ),
            child: Row(
              children: [
                Container(
                  width: 40,
                  height: 40,
                  decoration: BoxDecoration(
                    color: _getPartyColor(party),
                    shape: BoxShape.circle,
                  ),
                  child: const Icon(
                    Icons.person,
                    color: Colors.white,
                    size: 24,
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Member of Parliament',
                        style: Theme.of(context).textTheme.bodySmall?.copyWith(
                          color: AppColors.textSecondary,
                        ),
                      ),
                      const SizedBox(height: 2),
                      Text(
                        mp,
                        style: Theme.of(context).textTheme.titleSmall?.copyWith(
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                      if (party != null) ...[
                        const SizedBox(height: 2),
                        Container(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 8,
                            vertical: 2,
                          ),
                          decoration: BoxDecoration(
                            color: _getPartyColor(party),
                            borderRadius: BorderRadius.circular(4),
                          ),
                          child: Text(
                            party,
                            style: const TextStyle(
                              color: Colors.white,
                              fontSize: 10,
                              fontWeight: FontWeight.w600,
                            ),
                          ),
                        ),
                      ],
                    ],
                  ),
                ),
              ],
            ),
          ),
        ],
      ],
    );
  }

  Color _getPartyColor(String? party) {
    switch (party) {
      case 'NDC':
        return const Color(0xFF006400); // Green
      case 'NPP':
        return const Color(0xFF0047AB); // Blue
      case 'IND':
        return const Color(0xFF808080); // Gray
      default:
        return AppColors.primary;
    }
  }
}

/// A compact version of the constituency selector for filter bars
class ConstituencyFilterDropdown extends StatelessWidget {
  final String? selectedRegion;
  final String? selectedConstituency;
  final ValueChanged<String?> onRegionChanged;
  final ValueChanged<String?> onConstituencyChanged;
  final bool showConstituency;

  const ConstituencyFilterDropdown({
    super.key,
    this.selectedRegion,
    this.selectedConstituency,
    required this.onRegionChanged,
    required this.onConstituencyChanged,
    this.showConstituency = true,
  });

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        Expanded(
          child: DropdownButtonFormField<String>(
            initialValue: selectedRegion,
            decoration: const InputDecoration(
              hintText: 'Region',
              contentPadding: EdgeInsets.symmetric(horizontal: 12, vertical: 8),
              isDense: true,
            ),
            items: [
              const DropdownMenuItem(value: null, child: Text('All Regions')),
              ...GhanaConstituencies.regionNames.map((region) {
                return DropdownMenuItem(
                  value: region,
                  child: Text(
                    region.replaceAll(' Region', ''),
                    overflow: TextOverflow.ellipsis,
                  ),
                );
              }),
            ],
            onChanged: (value) {
              onRegionChanged(value);
              if (value == null) {
                onConstituencyChanged(null);
              }
            },
            isExpanded: true,
          ),
        ),
        if (showConstituency && selectedRegion != null) ...[
          const SizedBox(width: 8),
          Expanded(
            child: DropdownButtonFormField<String>(
              initialValue: selectedConstituency,
              decoration: const InputDecoration(
                hintText: 'Constituency',
                contentPadding: EdgeInsets.symmetric(
                  horizontal: 12,
                  vertical: 8,
                ),
                isDense: true,
              ),
              items: [
                const DropdownMenuItem(value: null, child: Text('All')),
                ...GhanaConstituencies.getConstituencyNamesForRegion(
                  selectedRegion!,
                ).map((constituency) {
                  return DropdownMenuItem(
                    value: constituency,
                    child: Text(constituency, overflow: TextOverflow.ellipsis),
                  );
                }),
              ],
              onChanged: onConstituencyChanged,
              isExpanded: true,
            ),
          ),
        ],
      ],
    );
  }
}

/// A search dialog for finding constituencies
class ConstituencySearchDialog extends StatefulWidget {
  final Function(String region, String constituency, String mp) onSelected;

  const ConstituencySearchDialog({super.key, required this.onSelected});

  @override
  State<ConstituencySearchDialog> createState() =>
      _ConstituencySearchDialogState();
}

class _ConstituencySearchDialogState extends State<ConstituencySearchDialog> {
  final _searchController = TextEditingController();
  List<Constituency> _searchResults = [];

  @override
  void initState() {
    super.initState();
    _searchResults = GhanaConstituencies.allConstituencies.take(20).toList();
  }

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  void _performSearch(String query) {
    setState(() {
      if (query.isEmpty) {
        _searchResults = GhanaConstituencies.allConstituencies
            .take(20)
            .toList();
      } else {
        // Search both constituencies and MPs
        final constituencyResults = GhanaConstituencies.searchConstituencies(
          query,
        );
        final mpResults = GhanaConstituencies.searchMPs(query);

        // Combine and deduplicate
        final combined = <String, Constituency>{};
        for (final c in constituencyResults) {
          combined[c.name] = c;
        }
        for (final c in mpResults) {
          combined[c.name] = c;
        }
        _searchResults = combined.values.toList();
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    return Dialog(
      child: Container(
        width: MediaQuery.of(context).size.width * 0.9,
        height: MediaQuery.of(context).size.height * 0.7,
        padding: const EdgeInsets.all(16),
        child: Column(
          children: [
            Text(
              'Find Constituency or MP',
              style: Theme.of(context).textTheme.titleLarge,
            ),
            const SizedBox(height: 16),
            TextField(
              controller: _searchController,
              decoration: InputDecoration(
                hintText: 'Search by constituency or MP name...',
                prefixIcon: const Icon(Icons.search),
                border: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(8),
                ),
              ),
              onChanged: _performSearch,
            ),
            const SizedBox(height: 16),
            Expanded(
              child: ListView.builder(
                itemCount: _searchResults.length,
                itemBuilder: (context, index) {
                  final constituency = _searchResults[index];
                  final region = GhanaConstituencies.getRegionForConstituency(
                    constituency.name,
                  );

                  return ListTile(
                    leading: CircleAvatar(
                      backgroundColor: _getPartyColor(constituency.party),
                      child: Text(
                        constituency.party.substring(0, 1),
                        style: const TextStyle(
                          color: Colors.white,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                    ),
                    title: Text(constituency.name),
                    subtitle: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          constituency.mp,
                          style: const TextStyle(fontWeight: FontWeight.w500),
                        ),
                        Text(
                          region ?? '',
                          style: Theme.of(context).textTheme.bodySmall,
                        ),
                      ],
                    ),
                    isThreeLine: true,
                    onTap: () {
                      widget.onSelected(
                        region ?? '',
                        constituency.name,
                        constituency.mp,
                      );
                      Navigator.pop(context);
                    },
                  );
                },
              ),
            ),
            const SizedBox(height: 8),
            TextButton(
              onPressed: () => Navigator.pop(context),
              child: const Text('Cancel'),
            ),
          ],
        ),
      ),
    );
  }

  Color _getPartyColor(String party) {
    switch (party) {
      case 'NDC':
        return const Color(0xFF006400);
      case 'NPP':
        return const Color(0xFF0047AB);
      case 'IND':
        return const Color(0xFF808080);
      default:
        return AppColors.primary;
    }
  }
}
