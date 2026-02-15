import 'dart:async';
import 'package:flutter/material.dart';
import 'package:google_maps_flutter/google_maps_flutter.dart';
import '../../config/constants/app_constants.dart';
import '../../config/theme/app_colors.dart';
import '../../models/issue_model.dart';

/// A map widget centered on Ghana for displaying civic issues
class GhanaMapView extends StatefulWidget {
  final List<IssueModel>? issues;
  final LatLng? initialPosition;
  final double? initialZoom;
  final bool showUserLocation;
  final Function(IssueModel)? onIssueTapped;
  final Function(LatLng)? onMapTapped;
  final bool allowPanning;
  final double height;

  const GhanaMapView({
    super.key,
    this.issues,
    this.initialPosition,
    this.initialZoom,
    this.showUserLocation = true,
    this.onIssueTapped,
    this.onMapTapped,
    this.allowPanning = true,
    this.height = 300,
  });

  @override
  State<GhanaMapView> createState() => _GhanaMapViewState();
}

class _GhanaMapViewState extends State<GhanaMapView> {
  final Completer<GoogleMapController> _controller = Completer();
  Set<Marker> _markers = {};

  // Ghana center coordinates
  static const LatLng _ghanaCenter = LatLng(
    AppConstants.defaultLatitude,
    AppConstants.defaultLongitude,
  );

  // Ghana bounds for camera restriction
  static final LatLngBounds _ghanaBounds = LatLngBounds(
    southwest: const LatLng(
      AppConstants.ghanaSouthLat,
      AppConstants.ghanaWestLng,
    ),
    northeast: const LatLng(
      AppConstants.ghanaNorthLat,
      AppConstants.ghanaEastLng,
    ),
  );

  @override
  void initState() {
    super.initState();
    _buildMarkers();
  }

  @override
  void didUpdateWidget(GhanaMapView oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (widget.issues != oldWidget.issues) {
      _buildMarkers();
    }
  }

  void _buildMarkers() {
    if (widget.issues == null) {
      setState(() => _markers = {});
      return;
    }

    final markers = widget.issues!.map((issue) {
      return Marker(
        markerId: MarkerId(issue.id),
        position: LatLng(issue.latitude, issue.longitude),
        infoWindow: InfoWindow(
          title: issue.title,
          snippet: issue.category,
          onTap: () {
            if (widget.onIssueTapped != null) {
              widget.onIssueTapped!(issue);
            }
          },
        ),
        icon: _getMarkerIcon(issue.category, issue.status),
      );
    }).toSet();

    setState(() => _markers = markers);
  }

  BitmapDescriptor _getMarkerIcon(String category, String status) {
    // Use different hues for different statuses
    double hue;
    switch (status.toLowerCase()) {
      case 'resolved':
        hue = BitmapDescriptor.hueGreen;
        break;
      case 'in_progress':
        hue = BitmapDescriptor.hueOrange;
        break;
      case 'acknowledged':
        hue = BitmapDescriptor.hueYellow;
        break;
      default:
        hue = BitmapDescriptor.hueRed;
    }
    return BitmapDescriptor.defaultMarkerWithHue(hue);
  }

  Future<void> animateToLocation(LatLng location, {double? zoom}) async {
    final controller = await _controller.future;
    controller.animateCamera(
      CameraUpdate.newCameraPosition(
        CameraPosition(target: location, zoom: zoom ?? 14.0),
      ),
    );
  }

  Future<void> animateToGhana() async {
    final controller = await _controller.future;
    controller.animateCamera(
      CameraUpdate.newCameraPosition(
        CameraPosition(target: _ghanaCenter, zoom: AppConstants.defaultZoom),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final initialPosition = widget.initialPosition ?? _ghanaCenter;
    final initialZoom = widget.initialZoom ?? AppConstants.defaultZoom;

    return SizedBox(
      height: widget.height,
      child: ClipRRect(
        borderRadius: BorderRadius.circular(12),
        child: Stack(
          children: [
            GoogleMap(
              initialCameraPosition: CameraPosition(
                target: initialPosition,
                zoom: initialZoom,
              ),
              markers: _markers,
              myLocationEnabled: widget.showUserLocation,
              myLocationButtonEnabled: false,
              zoomControlsEnabled: false,
              mapToolbarEnabled: false,
              compassEnabled: true,
              scrollGesturesEnabled: widget.allowPanning,
              zoomGesturesEnabled: widget.allowPanning,
              rotateGesturesEnabled: widget.allowPanning,
              tiltGesturesEnabled: false,
              minMaxZoomPreference: const MinMaxZoomPreference(
                AppConstants.minZoom,
                AppConstants.maxZoom,
              ),
              // Restrict camera to Ghana bounds
              cameraTargetBounds: CameraTargetBounds(_ghanaBounds),
              onMapCreated: (controller) {
                _controller.complete(controller);
              },
              onTap: widget.onMapTapped,
            ),
            // Map controls overlay
            Positioned(
              right: 8,
              bottom: 8,
              child: Column(
                children: [
                  _MapControlButton(
                    icon: Icons.my_location,
                    onPressed: () async {
                      // TODO: Get current location and animate to it
                    },
                    tooltip: 'My Location',
                  ),
                  const SizedBox(height: 8),
                  _MapControlButton(
                    icon: Icons.public,
                    onPressed: animateToGhana,
                    tooltip: 'Show Ghana',
                  ),
                ],
              ),
            ),
            // Legend
            Positioned(
              left: 8,
              bottom: 8,
              child: Container(
                padding: const EdgeInsets.all(8),
                decoration: BoxDecoration(
                  color: Colors.white.withValues(alpha: 0.9),
                  borderRadius: BorderRadius.circular(8),
                  boxShadow: [
                    BoxShadow(
                      color: Colors.black.withValues(alpha: 0.1),
                      blurRadius: 4,
                    ),
                  ],
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    _LegendItem(color: Colors.red, label: 'Submitted'),
                    _LegendItem(
                      color: Colors.yellow.shade700,
                      label: 'Acknowledged',
                    ),
                    _LegendItem(color: Colors.orange, label: 'In Progress'),
                    _LegendItem(color: Colors.green, label: 'Resolved'),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _MapControlButton extends StatelessWidget {
  final IconData icon;
  final VoidCallback onPressed;
  final String tooltip;

  const _MapControlButton({
    required this.icon,
    required this.onPressed,
    required this.tooltip,
  });

  @override
  Widget build(BuildContext context) {
    return Material(
      elevation: 2,
      shape: const CircleBorder(),
      child: InkWell(
        onTap: onPressed,
        customBorder: const CircleBorder(),
        child: Container(
          width: 40,
          height: 40,
          decoration: const BoxDecoration(
            color: Colors.white,
            shape: BoxShape.circle,
          ),
          child: Icon(icon, color: AppColors.primary, size: 20),
        ),
      ),
    );
  }
}

class _LegendItem extends StatelessWidget {
  final Color color;
  final String label;

  const _LegendItem({required this.color, required this.label});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 2),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Container(
            width: 12,
            height: 12,
            decoration: BoxDecoration(color: color, shape: BoxShape.circle),
          ),
          const SizedBox(width: 6),
          Text(label, style: const TextStyle(fontSize: 10)),
        ],
      ),
    );
  }
}

/// A simple location picker map for Ghana
class GhanaLocationPicker extends StatefulWidget {
  final LatLng? initialLocation;
  final Function(LatLng) onLocationSelected;

  const GhanaLocationPicker({
    super.key,
    this.initialLocation,
    required this.onLocationSelected,
  });

  @override
  State<GhanaLocationPicker> createState() => _GhanaLocationPickerState();
}

class _GhanaLocationPickerState extends State<GhanaLocationPicker> {
  final Completer<GoogleMapController> _controller = Completer();
  LatLng? _selectedLocation;
  Marker? _marker;

  static const LatLng _ghanaCenter = LatLng(
    AppConstants.defaultLatitude,
    AppConstants.defaultLongitude,
  );

  static final LatLngBounds _ghanaBounds = LatLngBounds(
    southwest: const LatLng(
      AppConstants.ghanaSouthLat,
      AppConstants.ghanaWestLng,
    ),
    northeast: const LatLng(
      AppConstants.ghanaNorthLat,
      AppConstants.ghanaEastLng,
    ),
  );

  @override
  void initState() {
    super.initState();
    _selectedLocation = widget.initialLocation;
    if (_selectedLocation != null) {
      _updateMarker(_selectedLocation!);
    }
  }

  void _updateMarker(LatLng position) {
    setState(() {
      _selectedLocation = position;
      _marker = Marker(
        markerId: const MarkerId('selected_location'),
        position: position,
        draggable: true,
        onDragEnd: (newPosition) {
          _updateMarker(newPosition);
          widget.onLocationSelected(newPosition);
        },
      );
    });
    widget.onLocationSelected(position);
  }

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        SizedBox(
          height: 250,
          child: ClipRRect(
            borderRadius: BorderRadius.circular(12),
            child: GoogleMap(
              initialCameraPosition: CameraPosition(
                target: widget.initialLocation ?? _ghanaCenter,
                zoom: widget.initialLocation != null
                    ? 14.0
                    : AppConstants.defaultZoom,
              ),
              markers: _marker != null ? {_marker!} : {},
              myLocationEnabled: true,
              myLocationButtonEnabled: true,
              zoomControlsEnabled: true,
              cameraTargetBounds: CameraTargetBounds(_ghanaBounds),
              minMaxZoomPreference: const MinMaxZoomPreference(
                AppConstants.minZoom,
                AppConstants.maxZoom,
              ),
              onMapCreated: (controller) {
                _controller.complete(controller);
              },
              onTap: _updateMarker,
            ),
          ),
        ),
        if (_selectedLocation != null) ...[
          const SizedBox(height: 8),
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
            decoration: BoxDecoration(
              color: AppColors.inputBackground,
              borderRadius: BorderRadius.circular(8),
            ),
            child: Row(
              children: [
                const Icon(
                  Icons.location_pin,
                  color: AppColors.primary,
                  size: 20,
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: Text(
                    'Lat: ${_selectedLocation!.latitude.toStringAsFixed(4)}, '
                    'Lng: ${_selectedLocation!.longitude.toStringAsFixed(4)}',
                    style: Theme.of(context).textTheme.bodySmall,
                  ),
                ),
              ],
            ),
          ),
        ],
        const SizedBox(height: 8),
        Text(
          'Tap on the map to select a location in Ghana',
          style: Theme.of(
            context,
          ).textTheme.bodySmall?.copyWith(color: AppColors.textSecondary),
        ),
      ],
    );
  }
}
