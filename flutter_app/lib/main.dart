import 'package:flutter/material.dart';
import 'services/api_client.dart';
import 'theme/brand_tokens.dart';
import 'screens/login_screen.dart';
import 'screens/home_shell.dart';

void main() {
  runApp(const MaliksOpsApp());
}

class MaliksOpsApp extends StatefulWidget {
  const MaliksOpsApp({super.key});

  @override
  State<MaliksOpsApp> createState() => _MaliksOpsAppState();
}

class _MaliksOpsAppState extends State<MaliksOpsApp> {
  final ApiClient api = ApiClient();
  bool ready = false;

  @override
  void initState() {
    super.initState();
    api.restoreSession().then((_) {
      if (mounted) setState(() => ready = true);
    });
  }

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: "Malik's Rent A Car Ops",
      debugShowCheckedModeBanner: false,
      theme: BrandTokens.darkTheme(),
      home: !ready
          ? const Scaffold(
              body: Center(child: CircularProgressIndicator()),
            )
          : api.currentUser == null
              ? LoginScreen(
                  api: api,
                  onAuthenticated: () => setState(() {}),
                )
              : HomeShell(
                  api: api,
                  onLogout: () async {
                    await api.logout();
                    setState(() {});
                  },
                ),
    );
  }
}
