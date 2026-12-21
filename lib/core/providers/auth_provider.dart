import 'package:flutter/foundation.dart';
import '../../models/user_model.dart';
import '../contracts/auth_repository.dart';
import '../services/unconnected_auth_repository.dart';
import '../utils/logger.dart';

/// Provider for authentication state management
class AuthProvider with ChangeNotifier {
  final AuthRepository _authService;
  
  UserModel? _user;
  bool _isLoading = false;
  String? _error;

  AuthProvider({AuthRepository? authService})
      : _authService = authService ?? const UnconnectedAuthRepository();

  // Getters
  UserModel? get user => _user;
  bool get isLoading => _isLoading;
  String? get error => _error;
  bool get isAuthenticated => _authService.isSignedIn;

  /// Initialize auth state
  Future<void> initialize() async {
    _setLoading(true);
    try {
      // Check if user is already logged in
      _user = await _authService.getCurrentUserData();
      _setLoading(false);
    } catch (e) {
      AppLogger.error('Auth initialization error: $e', error: e);
      _setError('Failed to initialize: $e');
      _setLoading(false);
    }
  }

  /// Sign in with email and password
  Future<bool> signIn({
    required String email,
    required String password,
  }) async {
    _setLoading(true);
    _clearError();
    
    try {
      await _authService.signInWithEmail(
        email: email,
        password: password,
      );
      _user = await _authService.getCurrentUserData();
      _setLoading(false);
      return true;
    } catch (e) {
      _setError(e.toString());
      _setLoading(false);
      return false;
    }
  }

  /// Register new user
  Future<bool> register({
    required String email,
    required String password,
    required String displayName,
    String? phoneNumber,
    String? district,
    String? region,
    String? constituency,
    String? party,
    String? ministry,
    List<String>? issueCategories,
    String role = 'citizen',
  }) async {
    _setLoading(true);
    _clearError();
    
    try {
      await _authService.registerWithEmail(
        email: email,
        password: password,
        displayName: displayName,
        phoneNumber: phoneNumber,
        district: district,
        region: region,
        constituency: constituency,
        party: party,
        ministry: ministry,
        issueCategories: issueCategories,
        role: role,
      );
      _user = await _authService.getCurrentUserData();
      _setLoading(false);
      return true;
    } catch (e) {
      _setError(e.toString());
      _setLoading(false);
      return false;
    }
  }

  /// Sign out
  Future<void> signOut() async {
    _setLoading(true);
    try {
      await _authService.signOut();
      _user = null;
    } catch (e) {
      _setError(e.toString());
    }
    _setLoading(false);
  }

  /// Send password reset email
  Future<bool> sendPasswordResetEmail(String email) async {
    _setLoading(true);
    _clearError();
    
    try {
      await _authService.sendPasswordResetEmail(email);
      _setLoading(false);
      return true;
    } catch (e) {
      _setError(e.toString());
      _setLoading(false);
      return false;
    }
  }

  /// Update user profile
  Future<bool> updateProfile({
    String? displayName,
    String? phoneNumber,
    String? district,
    String? region,
    String? photoUrl,
  }) async {
    _setLoading(true);
    _clearError();
    
    try {
      await _authService.updateProfile(
        displayName: displayName,
        phoneNumber: phoneNumber,
        district: district,
        region: region,
        photoUrl: photoUrl,
      );
      _user = await _authService.getCurrentUserData();
      _setLoading(false);
      return true;
    } catch (e) {
      _setError(e.toString());
      _setLoading(false);
      return false;
    }
  }

  /// Refresh user data
  Future<void> refreshUser() async {
    if (_authService.isSignedIn) {
      _user = await _authService.getCurrentUserData();
      notifyListeners();
    }
  }

  // Private helpers
  void _setLoading(bool value) {
    _isLoading = value;
    notifyListeners();
  }

  void _setError(String? error) {
    _error = error;
    notifyListeners();
  }

  void _clearError() {
    _error = null;
  }
}
