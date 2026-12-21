#!/usr/bin/env bash
# Regenerates shared/src/data/*.json and shared/tests/golden.json from the
# original Dart code. Needs the Flutter SDK; the web application does not.
# Usage: scripts/flutter-parity/run.sh [path-to-flutter-project]
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
WEB="$(cd "$HERE/../.." && pwd)"
FLUTTER_PROJECT="${1:-$(cd "$WEB/.." && pwd)}"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

mkdir -p "$WORK/lib" "$WORK/test"
for path in config/constants core/data/ghana_constituencies.dart core/utils models \
  core/services/{gamification,ghana_card,local_database,localization,open_data,workflow}_service.dart; do
  mkdir -p "$WORK/lib/$(dirname "$path")"
  cp -R "$FLUTTER_PROJECT/lib/$path" "$WORK/lib/$path"
done
# The translation maps are private; expose them in the COPY only.
perl -0pi -e 's/(class LocalizationService extends ChangeNotifier \{)/$1\n  static Map<String, Map<String, String>> exportTranslations() => {"en": _englishTranslations, "tw": _twiTranslations, "ga": _gaTranslations, "ee": _eweTranslations, "ha": _hausaTranslations, "dag": _dagbaniTranslations, "fat": _fanteTranslations};/' \
  "$WORK/lib/core/services/localization_service.dart"
cp "$HERE/export_test.dart.txt" "$WORK/test/export_test.dart"
cat > "$WORK/pubspec.yaml" <<'Y'
name: parity
publish_to: none
environment: { sdk: ^3.10.4 }
dependencies:
  flutter: { sdk: flutter }
  shared_preferences: ^2.3.3
dev_dependencies:
  flutter_test: { sdk: flutter }
Y
export PARITY_DATA_DIR="$WEB/shared/src/data" PARITY_GOLDEN_FILE="$WEB/shared/tests/golden.json"
mkdir -p "$PARITY_DATA_DIR" "$(dirname "$PARITY_GOLDEN_FILE")"
cd "$WORK"
flutter pub get --offline >/dev/null 2>&1 || flutter pub get >/dev/null
flutter test test/export_test.dart
