import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';

class ApiClient {
  // Use --dart-define=API_BASE_URL=https://your-deployment.vercel.app for production
  // Default 10.0.2.2:3000 targets host localhost from Android Emulator.
  static const String baseUrl = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue: 'http://10.0.2.2:3000',
  );

  String? _token;
  Map<String, dynamic>? currentUser;

  Future<void> restoreSession() async {
    final prefs = await SharedPreferences.getInstance();
    _token = prefs.getString('maliks_bearer_token');
    final userRaw = prefs.getString('maliks_user');
    if (userRaw != null) {
      currentUser = jsonDecode(userRaw) as Map<String, dynamic>;
    }
  }

  Map<String, String> _headers() => {
        'Content-Type': 'application/json',
        if (_token != null) 'Authorization': 'Bearer $_token',
      };

  Future<Map<String, dynamic>> login(String email, String password) async {
    final res = await http.post(
      Uri.parse('$baseUrl/api/auth/login'),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({'email': email.trim(), 'password': password}),
    );
    final data = jsonDecode(res.body) as Map<String, dynamic>;
    if (res.statusCode != 200) {
      throw Exception(data['error'] ?? 'Login failed');
    }
    _token = data['token'] as String;
    currentUser = data['user'] as Map<String, dynamic>;
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('maliks_bearer_token', _token!);
    await prefs.setString('maliks_user', jsonEncode(currentUser));
    return currentUser!;
  }

  Future<void> logout() async {
    _token = null;
    currentUser = null;
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove('maliks_bearer_token');
    await prefs.remove('maliks_user');
  }

  Future<Map<String, dynamic>> fetchOverview() async {
    final res = await http.get(
      Uri.parse('$baseUrl/api/admin/overview'),
      headers: _headers(),
    );
    if (res.statusCode != 200) throw Exception('Failed to load overview');
    return jsonDecode(res.body) as Map<String, dynamic>;
  }

  Future<List<dynamic>> fetchBookings() async {
    final res = await http.get(
      Uri.parse('$baseUrl/api/bookings'),
      headers: _headers(),
    );
    if (res.statusCode != 200) throw Exception('Failed to load bookings');
    final data = jsonDecode(res.body) as Map<String, dynamic>;
    return data['bookings'] as List<dynamic>;
  }

  Future<void> updateBookingStatus(String reference, String status) async {
    final res = await http.patch(
      Uri.parse('$baseUrl/api/bookings/$reference'),
      headers: _headers(),
      body: jsonEncode({'status': status}),
    );
    if (res.statusCode != 200) {
      final err = jsonDecode(res.body) as Map<String, dynamic>;
      throw Exception(err['error'] ?? 'Status update failed');
    }
  }

  Future<List<dynamic>> fetchFleet() async {
    final res = await http.get(
      Uri.parse('$baseUrl/api/fleet'),
      headers: _headers(),
    );
    if (res.statusCode != 200) throw Exception('Failed to load fleet');
    final data = jsonDecode(res.body) as Map<String, dynamic>;
    return data['vehicles'] as List<dynamic>;
  }

  Future<Map<String, dynamic>> fetchReport(String from, String to) async {
    final res = await http.get(
      Uri.parse('$baseUrl/api/admin/reports?from=$from&to=$to&format=json'),
      headers: _headers(),
    );
    if (res.statusCode != 200) throw Exception('Failed to load report');
    return jsonDecode(res.body) as Map<String, dynamic>;
  }
}
