import '../../models/user_model.dart';
import '../contracts/auth_repository.dart';

/// Shown to the user when an account feature needs the new backend.
class BackendNotConnectedException implements Exception {
  const BackendNotConnectedException();

  @override
  String toString() =>
      'Accounts are unavailable until the new CivicLens backend is connected.';
}

/// Used until the new backend is connected. Nobody is signed in, and
/// every account action fails with a clear message.
class UnconnectedAuthRepository implements AuthRepository {
  const UnconnectedAuthRepository();

  static Future<Never> _unavailable() =>
      Future.error(const BackendNotConnectedException());

  @override
  bool get isSignedIn => false;

  @override
  Future<UserModel?> getCurrentUserData() async => null;

  @override
  Future<void> signOut() async {}

  @override
  Future<void> signInWithEmail({
    required String email,
    required String password,
  }) =>
      _unavailable();

  @override
  Future<void> registerWithEmail({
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
  }) =>
      _unavailable();

  @override
  Future<void> sendPasswordResetEmail(String email) => _unavailable();

  @override
  Future<void> updateProfile({
    String? displayName,
    String? phoneNumber,
    String? district,
    String? region,
    String? photoUrl,
  }) =>
      _unavailable();
}
