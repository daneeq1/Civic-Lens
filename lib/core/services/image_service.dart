import 'dart:io';
import 'package:image_picker/image_picker.dart';
import '../../config/constants/app_constants.dart';
import '../utils/logger.dart';

/// Service for picking and checking photos
class ImageService {
  final ImagePicker _picker = ImagePicker();

  /// Pick image from camera
  Future<File?> pickImageFromCamera({
    int maxWidth = 1920,
    int maxHeight = 1080,
    int quality = 85,
  }) async {
    try {
      final XFile? image = await _picker.pickImage(
        source: ImageSource.camera,
        maxWidth: maxWidth.toDouble(),
        maxHeight: maxHeight.toDouble(),
        imageQuality: quality,
      );
      if (image != null) {
        return File(image.path);
      }
      return null;
    } catch (e) {
      AppLogger.error('Error picking image from camera: $e', error: e);
      return null;
    }
  }

  /// Pick image from gallery
  Future<File?> pickImageFromGallery({
    int maxWidth = 1920,
    int maxHeight = 1080,
    int quality = 85,
  }) async {
    try {
      final XFile? image = await _picker.pickImage(
        source: ImageSource.gallery,
        maxWidth: maxWidth.toDouble(),
        maxHeight: maxHeight.toDouble(),
        imageQuality: quality,
      );
      if (image != null) {
        return File(image.path);
      }
      return null;
    } catch (e) {
      AppLogger.error('Error picking image from gallery: $e', error: e);
      return null;
    }
  }

  /// Pick multiple images from gallery
  Future<List<File>> pickMultipleImages({
    int maxWidth = 1920,
    int maxHeight = 1080,
    int quality = 85,
    int maxImages = AppConstants.maxImagesPerIssue,
  }) async {
    try {
      final List<XFile> images = await _picker.pickMultiImage(
        maxWidth: maxWidth.toDouble(),
        maxHeight: maxHeight.toDouble(),
        imageQuality: quality,
      );
      return images.take(maxImages).map((xFile) => File(xFile.path)).toList();
    } catch (e) {
      AppLogger.error('Error picking multiple images: $e', error: e);
      return [];
    }
  }

  /// Check if file is valid image
  bool isValidImage(File file) {
    final extension = file.path.split('.').last.toLowerCase();
    return ['jpg', 'jpeg', 'png', 'gif', 'webp'].contains(extension);
  }

  /// Check file size (returns size in MB)
  double getFileSizeMB(File file) {
    return file.lengthSync() / (1024 * 1024);
  }

  /// Validate image for upload
  String? validateImage(File file) {
    if (!isValidImage(file)) {
      return 'Invalid image format. Please use JPG, PNG, or GIF.';
    }
    
    final sizeMB = getFileSizeMB(file);
    if (sizeMB > AppConstants.maxImageSizeMB) {
      return 'Image too large. Maximum size is ${AppConstants.maxImageSizeMB}MB.';
    }
    
    return null;
  }
}
