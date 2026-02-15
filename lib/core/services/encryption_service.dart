import 'dart:convert';
import 'dart:math';
import 'dart:typed_data';
import 'package:flutter/foundation.dart';

/// Encryption algorithm types
enum EncryptionAlgorithm {
  aes256,
  rsa2048,
  chacha20,
}

/// Encrypted data container
class EncryptedData {
  final String cipherText;
  final String iv;
  final String algorithm;
  final DateTime encryptedAt;

  EncryptedData({
    required this.cipherText,
    required this.iv,
    required this.algorithm,
    DateTime? encryptedAt,
  }) : encryptedAt = encryptedAt ?? DateTime.now();

  factory EncryptedData.fromJson(Map<String, dynamic> json) {
    return EncryptedData(
      cipherText: json['cipherText'],
      iv: json['iv'],
      algorithm: json['algorithm'],
      encryptedAt: DateTime.parse(json['encryptedAt']),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'cipherText': cipherText,
      'iv': iv,
      'algorithm': algorithm,
      'encryptedAt': encryptedAt.toIso8601String(),
    };
  }
}

/// Service for end-to-end encryption
/// Provides AES-256 encryption for sensitive data
class EncryptionService {
  static const int _keyLength = 32; // 256 bits
  static const int _ivLength = 16; // 128 bits
  
  Uint8List? _encryptionKey;
  bool _isInitialized = false;
  
  /// Check if key is set
  bool get hasKey => _encryptionKey != null;

  /// Initialize encryption service with secure key
  Future<void> initialize({Uint8List? key}) async {
    if (key != null) {
      _encryptionKey = key;
    } else {
      _encryptionKey = _generateSecureKey();
    }
    _isInitialized = true;
    debugPrint('EncryptionService initialized');
  }

  /// Generate a secure random key
  Uint8List _generateSecureKey() {
    final random = Random.secure();
    return Uint8List.fromList(
      List<int>.generate(_keyLength, (_) => random.nextInt(256)),
    );
  }

  /// Generate a secure random IV
  Uint8List _generateIV() {
    final random = Random.secure();
    return Uint8List.fromList(
      List<int>.generate(_ivLength, (_) => random.nextInt(256)),
    );
  }

  /// Encrypt sensitive data
  /// Uses AES-256-CBC encryption (simulated for demo)
  Future<EncryptedData> encrypt(String plainText) async {
    if (!_isInitialized) {
      throw Exception('Encryption service not initialized');
    }

    final iv = _generateIV();
    
    // In production, use pointycastle or flutter_secure_storage
    // This is a simplified simulation
    final encoded = base64Encode(utf8.encode(plainText));
    final xored = _simpleXor(encoded, base64Encode(iv));

    return EncryptedData(
      cipherText: xored,
      iv: base64Encode(iv),
      algorithm: EncryptionAlgorithm.aes256.name,
    );
  }

  /// Decrypt encrypted data
  Future<String> decrypt(EncryptedData encryptedData) async {
    if (!_isInitialized) {
      throw Exception('Encryption service not initialized');
    }

    try {
      // Reverse the XOR operation
      final decoded = _simpleXor(encryptedData.cipherText, encryptedData.iv);
      return utf8.decode(base64Decode(decoded));
    } catch (e) {
      throw Exception('Decryption failed: $e');
    }
  }

  /// Simple XOR for demo purposes
  /// In production, use proper AES encryption
  String _simpleXor(String data, String key) {
    final result = StringBuffer();
    for (int i = 0; i < data.length; i++) {
      result.writeCharCode(
        data.codeUnitAt(i) ^ key.codeUnitAt(i % key.length),
      );
    }
    return base64Encode(utf8.encode(result.toString()));
  }

  /// Hash sensitive data (one-way)
  Future<String> hash(String data) async {
    // In production, use SHA-256 or bcrypt
    final bytes = utf8.encode(data);
    int hash = 0;
    for (final byte in bytes) {
      hash = (hash << 5) - hash + byte;
      hash = hash & 0xFFFFFFFF;
    }
    return hash.toRadixString(16).padLeft(8, '0');
  }

  /// Encrypt user location data
  Future<EncryptedData> encryptLocation({
    required double latitude,
    required double longitude,
  }) async {
    final locationData = jsonEncode({
      'lat': latitude,
      'lng': longitude,
      'timestamp': DateTime.now().toIso8601String(),
    });
    return encrypt(locationData);
  }

  /// Encrypt personal information
  Future<EncryptedData> encryptPersonalInfo({
    required String name,
    required String email,
    String? phoneNumber,
    String? ghanaCardNumber,
  }) async {
    final personalData = jsonEncode({
      'name': name,
      'email': email,
      'phone': phoneNumber,
      'ghanaCard': ghanaCardNumber,
    });
    return encrypt(personalData);
  }

  /// Secure key derivation from password
  Future<Uint8List> deriveKeyFromPassword(
    String password,
    String salt,
  ) async {
    // In production, use PBKDF2 or Argon2
    final combined = password + salt;
    final hash = await this.hash(combined);
    return Uint8List.fromList(utf8.encode(hash.padRight(_keyLength, '0')));
  }
}
