# Malik's Rent A Car — Flutter Android Companion App

Connects directly to the shared Next.js backend REST API (`/api/auth/login`, `/api/admin/overview`, `/api/bookings`, `/api/fleet`, `/api/admin/reports`).

## Build Status Note
This workstation does not have the Flutter SDK or Android SDK installed, so no `.apk` binary was compiled here. The complete Dart source tree and `pubspec.yaml` are provided ready to build on a Flutter 3.24+ workstation.

## Setup & APK Build Steps
1. Copy the brand logo into `flutter_app/assets/maliks-logo.jpeg`:
   `cp "../web/public/brand/maliks-logo.jpeg" "assets/maliks-logo.jpeg"`
2. Initialize Android platform files if needed:
   `flutter create --platforms=android .`
3. Run against local Next.js server (Android Emulator uses `10.0.2.2`):
   `flutter run --dart-define=API_BASE_URL=http://10.0.2.2:3000`
4. Build signed/release APK pointing to your deployed Vercel API:
   `flutter build apk --release --dart-define=API_BASE_URL=https://your-maliks-domain.vercel.app`
   Output: `build/app/outputs/flutter-apk/app-release.apk`
