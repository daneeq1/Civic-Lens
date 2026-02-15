import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// Supported languages in CivicLens
enum AppLanguage {
  english('en', 'English', 'English'),
  twi('tw', 'Twi', 'Twi'),
  ga('ga', 'Ga', 'Ga'),
  ewe('ee', 'Ewe', 'Eʋegbe'),
  hausa('ha', 'Hausa', 'Hausa'),
  dagbani('dag', 'Dagbani', 'Dagbanli'),
  fante('fat', 'Fante', 'Mfantse');

  final String code;
  final String name;
  final String nativeName;

  const AppLanguage(this.code, this.name, this.nativeName);
}

/// Localization service for multi-language support
class LocalizationService extends ChangeNotifier {
  static const String _languageKey = 'selected_language';
  
  AppLanguage _currentLanguage = AppLanguage.english;
  Map<String, Map<String, String>> _translations = {};
  bool _isInitialized = false;

  AppLanguage get currentLanguage => _currentLanguage;
  bool get isInitialized => _isInitialized;
  Locale get currentLocale => Locale(_currentLanguage.code);

  /// Initialize localization service
  Future<void> initialize() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final savedLanguage = prefs.getString(_languageKey);
      
      if (savedLanguage != null) {
        _currentLanguage = AppLanguage.values.firstWhere(
          (l) => l.code == savedLanguage,
          orElse: () => AppLanguage.english,
        );
      }

      await _loadTranslations();
      _isInitialized = true;
      notifyListeners();
      debugPrint('LocalizationService initialized: ${_currentLanguage.name}');
    } catch (e) {
      debugPrint('Localization init error: $e');
      _isInitialized = true;
    }
  }

  /// Load all translations
  Future<void> _loadTranslations() async {
    _translations = {
      'en': _englishTranslations,
      'tw': _twiTranslations,
      'ga': _gaTranslations,
      'ee': _eweTranslations,
      'ha': _hausaTranslations,
      'dag': _dagbaniTranslations,
      'fat': _fanteTranslations,
    };
  }

  /// Change the current language
  Future<void> setLanguage(AppLanguage language) async {
    if (_currentLanguage == language) return;

    _currentLanguage = language;
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_languageKey, language.code);
    notifyListeners();
    debugPrint('Language changed to: ${language.name}');
  }

  /// Get translated string
  String translate(String key, {Map<String, String>? params}) {
    final langCode = _currentLanguage.code;
    String? text = _translations[langCode]?[key];
    
    // Fallback to English if translation not found
    text ??= _translations['en']?[key] ?? key;

    // Replace parameters
    if (params != null) {
      params.forEach((paramKey, value) {
        text = text!.replaceAll('{$paramKey}', value);
      });
    }

    return text!;
  }

  /// Shorthand for translate
  String tr(String key, {Map<String, String>? params}) {
    return translate(key, params: params);
  }

  /// Get all available languages
  List<AppLanguage> get availableLanguages => AppLanguage.values;

  // ========== TRANSLATIONS ==========

  static final Map<String, String> _englishTranslations = {
    // Common
    'app_name': 'CivicLens',
    'app_tagline': 'Your Voice in Local Governance',
    'loading': 'Loading...',
    'error': 'Error',
    'success': 'Success',
    'cancel': 'Cancel',
    'confirm': 'Confirm',
    'save': 'Save',
    'delete': 'Delete',
    'edit': 'Edit',
    'submit': 'Submit',
    'back': 'Back',
    'next': 'Next',
    'done': 'Done',
    'search': 'Search',
    'filter': 'Filter',
    'share': 'Share',
    'settings': 'Settings',
    'help': 'Help',
    'about': 'About',
    
    // Authentication
    'login': 'Login',
    'logout': 'Logout',
    'register': 'Register',
    'email': 'Email',
    'password': 'Password',
    'forgot_password': 'Forgot Password?',
    'create_account': 'Create Account',
    'already_have_account': 'Already have an account?',
    'dont_have_account': "Don't have an account?",
    
    // Navigation
    'home': 'Home',
    'dashboard': 'Dashboard',
    'community': 'Community',
    'profile': 'Profile',
    'report_issue': 'Report Issue',
    'my_issues': 'My Issues',
    
    // Issues
    'issue': 'Issue',
    'issues': 'Issues',
    'issue_title': 'Issue Title',
    'issue_description': 'Description',
    'issue_category': 'Category',
    'issue_location': 'Location',
    'issue_status': 'Status',
    'issue_submitted': 'Submitted',
    'issue_acknowledged': 'Acknowledged',
    'issue_in_progress': 'In Progress',
    'issue_resolved': 'Resolved',
    
    // Categories
    'cat_roads': 'Roads',
    'cat_sanitation': 'Sanitation',
    'cat_utilities': 'Utilities',
    'cat_safety': 'Safety',
    'cat_healthcare': 'Healthcare',
    'cat_education': 'Education',
    'cat_environment': 'Environment',
    'cat_other': 'Other',
    
    // Community
    'trending': 'Trending',
    'recent': 'Recent',
    'vote': 'Vote',
    'votes': 'Votes',
    'comment': 'Comment',
    'comments': 'Comments',
    'forum': 'Forum',
    'discussions': 'Discussions',
    
    // Profile
    'my_profile': 'My Profile',
    'edit_profile': 'Edit Profile',
    'verification': 'Verification',
    'verified': 'Verified',
    'not_verified': 'Not Verified',
    'ghana_card': 'Ghana Card',
    'verify_identity': 'Verify Identity',
    
    // Privacy
    'privacy': 'Privacy',
    'data_privacy': 'Data Privacy',
    'privacy_settings': 'Privacy Settings',
    'data_usage': 'Data Usage',
    'download_data': 'Download My Data',
    'delete_account': 'Delete Account',
    
    // Notifications
    'notifications': 'Notifications',
    'notification_settings': 'Notification Settings',
    'push_notifications': 'Push Notifications',
    'email_notifications': 'Email Notifications',
    
    // Messages
    'no_issues_found': 'No issues found',
    'issue_submitted_success': 'Issue submitted successfully!',
    'something_went_wrong': 'Something went wrong',
    'check_internet': 'Please check your internet connection',
    'login_success': 'Welcome back!',
    'logout_success': 'You have been logged out',
  };

  static final Map<String, String> _twiTranslations = {
    // Common
    'app_name': 'CivicLens',
    'app_tagline': 'Wo Nne wɔ Mmrantehunu Aban Mu',
    'loading': 'Ɛreload...',
    'error': 'Mfomso',
    'success': 'Ayɛ yiye',
    'cancel': 'Gyae',
    'confirm': 'Si so dua',
    'save': 'Fa sie',
    'delete': 'Yi fi hɔ',
    'edit': 'Sesa',
    'submit': 'Fa kɔ',
    'back': 'San kɔ',
    'next': 'Nea edi hɔ',
    'done': 'Awie',
    'search': 'Hwehwɛ',
    'filter': 'Yi mu',
    'share': 'Kyɛ',
    'settings': 'Nhyehyɛe',
    'help': 'Boa',
    'about': 'Fa ho asɛm',
    
    // Authentication
    'login': 'Bra mu',
    'logout': 'Fi mu kɔ',
    'register': 'Twerɛ wo din',
    'email': 'Email',
    'password': 'Password',
    'forgot_password': 'Wo werɛ afi wo password?',
    'create_account': 'Yɛ account',
    
    // Navigation
    'home': 'Fie',
    'dashboard': 'Dashboard',
    'community': 'Kuro mu',
    'profile': 'Wo ho nsɛm',
    'report_issue': 'Ka ɔhaw ho',
    'my_issues': 'Me nsɛm',
    
    // Issues
    'issue': 'Ɔhaw',
    'issues': 'Ahaw',
    'issue_title': 'Ɔhaw din',
    'issue_description': 'Nsɛm',
    'issue_category': 'Ɛkuw',
    'issue_location': 'Beae',
    'issue_status': 'Sɛnea ɛte',
    'issue_submitted': 'Wɔde akɔ',
    'issue_acknowledged': 'Wɔasom',
    'issue_in_progress': 'Ɛrekɔ so',
    'issue_resolved': 'Wɔawie',
    
    // Categories
    'cat_roads': 'Akwan',
    'cat_sanitation': 'Ahotɔ',
    'cat_utilities': 'Wura adwuma',
    'cat_safety': 'Ahotoso',
    'cat_healthcare': 'Apɔmuden',
    'cat_education': 'Adesua',
    'cat_environment': 'Atifi',
    'cat_other': 'Afoforo',
    
    // Community
    'trending': 'Nea ɛrekɔ so',
    'recent': 'Nea ɛyɛ foforo',
    'vote': 'To aba',
    'votes': 'Aba',
    'comment': 'Asɛm',
    'comments': 'Nsɛm',
    
    // Profile
    'my_profile': 'Me ho nsɛm',
    'verified': 'Wɔahwɛ mu',
    'ghana_card': 'Ghana Card',
  };

  static final Map<String, String> _gaTranslations = {
    // Common
    'app_name': 'CivicLens',
    'app_tagline': 'Bo Nu Lɛ Akɛ He Bii',
    'loading': 'Ekɛfee...',
    'error': 'Ekpaa',
    'success': 'Eyɛ shiŋ',
    'cancel': 'Yitɔɔ',
    'confirm': 'Dani',
    'save': 'Kpaa',
    'delete': 'Kɛ fi',
    'submit': 'Kɛ yi',
    
    // Authentication
    'login': 'Ba mli',
    'logout': 'Yi fi mli',
    'register': 'Ŋmɛɛ bo nɛɛ',
    'email': 'Email',
    'password': 'Password',
    
    // Navigation
    'home': 'Weku',
    'dashboard': 'Dashboard',
    'community': 'Mɛi',
    'profile': 'Bo hɛ',
    'report_issue': 'Kasa shikpɔŋ hɛ',
    
    // Issues
    'issue': 'Shikpɔŋ',
    'issues': 'Shikpɔŋŋ tsui',
    'issue_submitted': 'Wɔ kɛ yi',
    'issue_resolved': 'Wɔ wieee',
    
    // Categories
    'cat_roads': 'Blɔfo',
    'cat_sanitation': 'Klalaa',
    'cat_safety': 'Klɔyeli',
  };

  static final Map<String, String> _eweTranslations = {
    // Common
    'app_name': 'CivicLens',
    'app_tagline': 'Wò Gbe Le Duko Dɔwɔwɔ Me',
    'loading': 'Edze dzi...',
    'error': 'Vodada',
    'success': 'Edze',
    'cancel': 'Dzudzɔ',
    'confirm': 'Ka kple',
    'save': 'Dzra ɖe anyi',
    'delete': 'Tutui',
    'submit': 'Ɖoe ɖa',
    
    // Authentication
    'login': 'Ge eme',
    'logout': 'Do go',
    'register': 'Ŋlɔ ŋkɔ',
    'email': 'Email',
    'password': 'Xexlẽdzesi',
    
    // Navigation
    'home': 'Aƒe',
    'dashboard': 'Dashboard',
    'community': 'Duko',
    'profile': 'Wò ŋutinyawo',
    'report_issue': 'Ɖo nya gã',
    
    // Issues
    'issue': 'Nya gã',
    'issues': 'Nya gãwo',
    'issue_submitted': 'Wòɖoe',
    'issue_resolved': 'Woɖee eme',
    
    // Categories
    'cat_roads': 'Mɔwo',
    'cat_sanitation': 'Kɔkɔkɔ',
    'cat_safety': 'Deɖeame',
    'cat_healthcare': 'Dɔyɔyɔ',
    'cat_education': 'Nufiame',
  };

  static final Map<String, String> _hausaTranslations = {
    // Common
    'app_name': 'CivicLens',
    'app_tagline': 'Muryar Ka A Gwamnatin Gida',
    'loading': 'Ana lodawa...',
    'error': 'Kuskure',
    'success': 'An yi nasara',
    'cancel': 'Soke',
    'confirm': 'Tabbatar',
    'save': 'Ajiye',
    'delete': 'Share',
    'submit': 'Aika',
    
    // Authentication
    'login': 'Shiga',
    'logout': 'Fita',
    'register': 'Yi rajista',
    'email': 'Imel',
    'password': 'Kalmar sirri',
    
    // Navigation
    'home': 'Gida',
    'dashboard': 'Dashboard',
    'community': 'Al\'umma',
    'profile': 'Bayanan kai',
    'report_issue': 'Ba da rahoton matsala',
    
    // Issues
    'issue': 'Matsala',
    'issues': 'Matsaloli',
    'issue_submitted': 'An aika',
    'issue_resolved': 'An warware',
    
    // Categories
    'cat_roads': 'Hanyoyi',
    'cat_sanitation': 'Tsafta',
    'cat_safety': 'Tsaro',
    'cat_healthcare': 'Kiwon lafiya',
    'cat_education': 'Ilimi',
  };

  static final Map<String, String> _dagbaniTranslations = {
    // Common
    'app_name': 'CivicLens',
    'app_tagline': 'A Tuli Sheli Ka Naam Yili',
    'loading': 'Di yire...',
    'error': 'Yaɣi',
    'success': 'Di nyɛ sheli',
    'cancel': 'Che',
    'confirm': 'Ti di',
    'save': 'Zaŋ pihi',
    'submit': 'Ti',
    
    // Authentication
    'login': 'Kpe',
    'logout': 'Yi',
    'register': 'Sabi a yuuli',
    
    // Navigation
    'home': 'Yili',
    'dashboard': 'Dashboard',
    'community': 'Tiŋa',
    'profile': 'A yɛltɔɣa',
    'report_issue': 'Togsi palga',
  };

  static final Map<String, String> _fanteTranslations = {
    // Common
    'app_name': 'CivicLens',
    'app_tagline': 'Wo Nne wɔ Oman Mu Aban',
    'loading': 'Ɛreload...',
    'error': 'Mfomso',
    'success': 'Ayɛ yiye',
    'cancel': 'Gyae',
    'confirm': 'Si so dua',
    'save': 'Fa sie',
    'submit': 'Fa kɔ',
    
    // Authentication
    'login': 'Bra mu',
    'logout': 'Fi mu kɔ',
    'register': 'Twerɛ wo dzin',
    
    // Navigation
    'home': 'Efie',
    'dashboard': 'Dashboard',
    'community': 'Kuro',
    'profile': 'Wo ho nsɛm',
    'report_issue': 'Ka asɛm',
    
    // Issues
    'issue': 'Asɛm',
    'issues': 'Nsɛm',
    
    // Categories
    'cat_roads': 'Akwan',
    'cat_sanitation': 'Ahodzii',
  };
}

/// Extension for easy localization access in widgets
extension LocalizationExtension on BuildContext {
  LocalizationService get localization {
    // This would be provided through Provider in the app
    return LocalizationService();
  }
  
  String tr(String key, {Map<String, String>? params}) {
    return localization.translate(key, params: params);
  }
}
