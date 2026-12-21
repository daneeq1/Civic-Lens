import '../../models/user_model.dart';

/// Contract for authentication backend operations.
abstract class AuthRepository {
  bool get isSignedIn;

  Future<void> signInWithEmail({
    required String email,
    required String password,
  });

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
    String role,
  });

  Future<void> signOut();

  Future<void> sendPasswordResetEmail(String email);

  Future<UserModel?> getCurrentUserData();

  Future<void> updateProfile({
    String? displayName,
    String? phoneNumber,
    String? district,
    String? region,
    String? photoUrl,
  });
}
