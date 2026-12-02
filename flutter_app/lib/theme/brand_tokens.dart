import 'package:flutter/material.dart';

class BrandTokens {
  static const Color obsidian = Color(0xFF0B0D12);
  static const Color charcoal = Color(0xFF14171E);
  static const Color surface = Color(0xFF1B202A);
  static const Color brandRed = Color(0xFFE50920);
  static const Color inkWhite = Color(0xFFF5F6F8);
  static const Color inkSilver = Color(0xFFA1A8B5);

  static ThemeData darkTheme() {
    return ThemeData(
      useMaterial3: true,
      brightness: Brightness.dark,
      scaffoldBackgroundColor: obsidian,
      colorScheme: const ColorScheme.dark(
        primary: brandRed,
        surface: charcoal,
        onPrimary: inkWhite,
        onSurface: inkWhite,
      ),
      appBarTheme: const AppBarTheme(
        backgroundColor: charcoal,
        foregroundColor: inkWhite,
        elevation: 0,
      ),
      cardTheme: CardThemeData(
        color: charcoal,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(18),
          side: BorderSide(color: Colors.white.withOpacity(0.1)),
        ),
      ),
    );
  }
}
