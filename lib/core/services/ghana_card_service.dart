import 'dart:convert';
import 'package:flutter/foundation.dart';

/// Ghana Card verification status
enum VerificationStatus {
  pending,
  verified,
  failed,
  expired,
}

/// Ghana Card verification result
class GhanaCardVerificationResult {
  final bool isValid;
  final String? ghanaCardNumber;
  final String? fullName;
  final String? dateOfBirth;
  final String? gender;
  final String? nationality;
  final String? documentExpiryDate;
  final String? photoUrl;
  final VerificationStatus status;
  final String? errorMessage;
  final DateTime verifiedAt;

  GhanaCardVerificationResult({
    required this.isValid,
    this.ghanaCardNumber,
    this.fullName,
    this.dateOfBirth,
    this.gender,
    this.nationality,
    this.documentExpiryDate,
    this.photoUrl,
    this.status = VerificationStatus.pending,
    this.errorMessage,
    DateTime? verifiedAt,
  }) : verifiedAt = verifiedAt ?? DateTime.now();

  factory GhanaCardVerificationResult.fromJson(Map<String, dynamic> json) {
    return GhanaCardVerificationResult(
      isValid: json['isValid'] ?? false,
      ghanaCardNumber: json['ghanaCardNumber'],
      fullName: json['fullName'],
      dateOfBirth: json['dateOfBirth'],
      gender: json['gender'],
      nationality: json['nationality'],
      documentExpiryDate: json['documentExpiryDate'],
      photoUrl: json['photoUrl'],
      status: VerificationStatus.values.firstWhere(
        (e) => e.name == json['status'],
        orElse: () => VerificationStatus.pending,
      ),
      errorMessage: json['errorMessage'],
      verifiedAt: json['verifiedAt'] != null
          ? DateTime.parse(json['verifiedAt'])
          : DateTime.now(),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'isValid': isValid,
      'ghanaCardNumber': ghanaCardNumber,
      'fullName': fullName,
      'dateOfBirth': dateOfBirth,
      'gender': gender,
      'nationality': nationality,
      'documentExpiryDate': documentExpiryDate,
      'photoUrl': photoUrl,
      'status': status.name,
      'errorMessage': errorMessage,
      'verifiedAt': verifiedAt.toIso8601String(),
    };
  }
}

/// Service for Ghana Card (National ID) verification
/// Integrates with Ghana's National Identification Authority (NIA) API
class GhanaCardService {
  // In production, this would be the actual NIA API endpoint
  // ignore: unused_field
  static const String _baseUrl = 'https://api.nia.gov.gh/v1';
  
  // API configuration
  String? _apiKey;
  bool _isInitialized = false;

  /// Get initialization status
  bool get isInitialized => _isInitialized;
  
  /// Get API key (for debugging)
  String? get apiKey => _apiKey;

  /// Initialize the service with API credentials
  Future<void> initialize({String? apiKey}) async {
    _apiKey = apiKey;
    _isInitialized = true;
    debugPrint('GhanaCardService initialized');
  }

  /// Verify a Ghana Card number
  /// Returns verification result with user details
  Future<GhanaCardVerificationResult> verifyGhanaCard({
    required String cardNumber,
    String? dateOfBirth,
    String? phoneNumber,
  }) async {
    if (!_isInitialized) {
      return GhanaCardVerificationResult(
        isValid: false,
        status: VerificationStatus.failed,
        errorMessage: 'Service not initialized',
      );
    }

    // Validate card number format (GHA-XXXXXXXXX-X)
    if (!_isValidCardFormat(cardNumber)) {
      return GhanaCardVerificationResult(
        isValid: false,
        status: VerificationStatus.failed,
        errorMessage: 'Invalid Ghana Card number format',
      );
    }

    try {
      // In production, this would call the actual NIA API
      // For now, we simulate the verification
      await Future.delayed(const Duration(seconds: 2));

      // Mock successful verification for demo
      if (cardNumber.startsWith('GHA-')) {
        return GhanaCardVerificationResult(
          isValid: true,
          ghanaCardNumber: cardNumber,
          fullName: 'Demo User',
          dateOfBirth: dateOfBirth ?? '1990-01-01',
          gender: 'Male',
          nationality: 'Ghanaian',
          documentExpiryDate: '2030-12-31',
          status: VerificationStatus.verified,
        );
      }

      return GhanaCardVerificationResult(
        isValid: false,
        status: VerificationStatus.failed,
        errorMessage: 'Card not found in NIA database',
      );
    } catch (e) {
      return GhanaCardVerificationResult(
        isValid: false,
        status: VerificationStatus.failed,
        errorMessage: 'Verification failed: $e',
      );
    }
  }

  /// Verify using QR code scan from physical Ghana Card
  Future<GhanaCardVerificationResult> verifyFromQRCode(String qrData) async {
    try {
      // Parse QR code data
      final data = jsonDecode(qrData);
      final cardNumber = data['cardNumber'] as String?;
      
      if (cardNumber == null) {
        return GhanaCardVerificationResult(
          isValid: false,
          status: VerificationStatus.failed,
          errorMessage: 'Invalid QR code data',
        );
      }

      return verifyGhanaCard(cardNumber: cardNumber);
    } catch (e) {
      return GhanaCardVerificationResult(
        isValid: false,
        status: VerificationStatus.failed,
        errorMessage: 'Failed to parse QR code',
      );
    }
  }

  /// Verify using NFC read from Ghana Card chip
  Future<GhanaCardVerificationResult> verifyFromNFC(Map<String, dynamic> nfcData) async {
    try {
      final cardNumber = nfcData['cardNumber'] as String?;
      final chipSignature = nfcData['signature'] as String?;

      if (cardNumber == null || chipSignature == null) {
        return GhanaCardVerificationResult(
          isValid: false,
          status: VerificationStatus.failed,
          errorMessage: 'Invalid NFC data',
        );
      }

      // Verify chip signature (in production)
      // For now, proceed with standard verification
      return verifyGhanaCard(cardNumber: cardNumber);
    } catch (e) {
      return GhanaCardVerificationResult(
        isValid: false,
        status: VerificationStatus.failed,
        errorMessage: 'NFC verification failed: $e',
      );
    }
  }

  /// Validate Ghana Card number format
  bool _isValidCardFormat(String cardNumber) {
    // Ghana Card format: GHA-XXXXXXXXX-X (where X is alphanumeric)
    final regex = RegExp(r'^GHA-[A-Z0-9]{9}-[A-Z0-9]$');
    return regex.hasMatch(cardNumber.toUpperCase());
  }

  /// Check if a user is verified
  Future<bool> isUserVerified(String userId) async {
    // In production, this would check the database
    return false;
  }

  /// Get verification status for a user
  Future<VerificationStatus> getVerificationStatus(String userId) async {
    // In production, this would query the database
    return VerificationStatus.pending;
  }
}
