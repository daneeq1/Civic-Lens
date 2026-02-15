import 'dart:io';
import 'package:image_picker/image_picker.dart';
import 'package:uuid/uuid.dart';
import '../../config/constants/app_constants.dart';
import '../utils/logger.dart';

/// Service for handling image operations (local/localhost mode)
class ImageService {
  final ImagePicker _picker = ImagePicker();
  final Uuid _uuid = const Uuid();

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

  /// Upload image to localhost (mock)
  Future<String?> uploadImage(
    File file, {
    required String folder,
    String? fileName,
    void Function(double)? onProgress,
  }) async {
    try {
      final name = fileName ?? '${_uuid.v4()}.jpg';
      // In production, this would POST to http://localhost:8000/api/upload
      AppLogger.log('Mock upload image: $folder/$name');
      
      // Simulate upload progress
      if (onProgress != null) {
        for (int i = 0; i <= 10; i++) {
          await Future.delayed(const Duration(milliseconds: 50));
          onProgress(i / 10);
        }
      }
      
      // Return a mock URL
      return 'http://localhost:8000/uploads/$folder/$name';
    } catch (e) {
      AppLogger.error('Error uploading image: $e', error: e);
      return null;
    }
  }

  /// Upload issue images
  Future<List<String>> uploadIssueImages(
    List<File> files, {
    required String issueId,
    void Function(int, double)? onProgress,
  }) async {
    final urls = <String>[];
    
    for (var i = 0; i < files.length; i++) {
      final url = await uploadImage(
        files[i],
        folder: '${AppConstants.issueImagesPath}/$issueId',
        fileName: 'image_$i.jpg',
        onProgress: onProgress != null ? (p) => onProgress(i, p) : null,
      );
      if (url != null) {
        urls.add(url);
      }
    }
    
    return urls;
  }

  /// Upload user avatar
  Future<String?> uploadAvatar(
    File file, {
    required String userId,
    void Function(double)? onProgress,
  }) async {
    return await uploadImage(
      file,
      folder: AppConstants.userAvatarsPath,
      fileName: '$userId.jpg',
      onProgress: onProgress,
    );
  }

  /// Delete image (mock)
  Future<bool> deleteImage(String url) async {
    try {
      AppLogger.log('Mock delete image: $url');
      // Would call: DELETE http://localhost:8000/api/images?url=$url
      return true;
    } catch (e) {
      AppLogger.error('Error deleting image: $e', error: e);
      return false;
    }
  }

  /// Delete all images in a folder (mock)
  Future<bool> deleteFolder(String folder) async {
    try {
      AppLogger.log('Mock delete folder: $folder');
      // Would call: DELETE http://localhost:8000/api/images/folder?folder=$folder
      return true;
    } catch (e) {
      AppLogger.error('Error deleting folder: $e', error: e);
      return false;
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
