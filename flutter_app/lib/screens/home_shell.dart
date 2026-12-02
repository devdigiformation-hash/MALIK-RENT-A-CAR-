import 'package:flutter/material.dart';
import '../services/api_client.dart';
import '../theme/brand_tokens.dart';

class HomeShell extends StatefulWidget {
  final ApiClient api;
  final VoidCallback onLogout;

  const HomeShell({super.key, required this.api, required this.onLogout});

  @override
  State<HomeShell> createState() => _HomeShellState();
}

class _HomeShellState extends State<HomeShell> {
  int _tabIndex = 0;
  Map<String, dynamic>? _overview;
  List<dynamic> _bookings = [];
  List<dynamic> _fleet = [];
  Map<String, dynamic>? _report;
  bool _loading = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    _refresh();
  }

  Future<void> _refresh() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final results = await Future.wait([
        widget.api.fetchOverview(),
        widget.api.fetchBookings(),
        widget.api.fetchFleet(),
        widget.api.fetchReport('2026-08-01', '2026-12-31'),
      ]);
      setState(() {
        _overview = results[0] as Map<String, dynamic>;
        _bookings = results[1] as List<dynamic>;
        _fleet = results[2] as List<dynamic>;
        _report = results[3] as Map<String, dynamic>;
      });
    } catch (e) {
      setState(() => _error = e.toString());
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _transition(String reference, String nextStatus) async {
    await widget.api.updateBookingStatus(reference, nextStatus);
    await _refresh();
  }

  @override
  Widget build(BuildContext context) {
    final user = widget.api.currentUser!;
    return Scaffold(
      appBar: AppBar(
        title: Text("Malik's Ops • ${user['role']}"),
        actions: [
          IconButton(onPressed: _refresh, icon: const Icon(Icons.refresh)),
          IconButton(onPressed: widget.onLogout, icon: const Icon(Icons.logout)),
        ],
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : _error != null
              ? Center(child: Text(_error!))
              : IndexedStack(
                  index: _tabIndex,
                  children: [
                    _buildOverview(),
                    _buildBookings(),
                    _buildFleet(),
                    _buildReports(),
                  ],
                ),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _tabIndex,
        onDestinationSelected: (i) => setState(() => _tabIndex = i),
        destinations: const [
          NavigationDestination(icon: Icon(Icons.dashboard), label: 'Overview'),
          NavigationDestination(icon: Icon(Icons.receipt_long), label: 'Bookings'),
          NavigationDestination(icon: Icon(Icons.directions_car), label: 'Fleet'),
          NavigationDestination(icon: Icon(Icons.bar_chart), label: 'Reports'),
        ],
      ),
    );
  }

  Widget _buildOverview() {
    final ov = _overview ?? {};
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        const Chip(label: Text('DEMO BACKEND SYNCED')),
        const SizedBox(height: 12),
        _kpiCard('Pending Review', '${ov['pendingReview'] ?? 0}'),
        _kpiCard('Upcoming Pickups', '${ov['upcomingPickups'] ?? 0}'),
        _kpiCard('Active Rentals', '${ov['activeRentals'] ?? 0}'),
        _kpiCard('Active Vehicles', '${ov['activeVehicles'] ?? 0} / ${ov['totalVehicles'] ?? 0}'),
        _kpiCard('Recorded Revenue', 'PKR ${ov['recordedRevenuePkr'] ?? 0}'),
      ],
    );
  }

  Widget _kpiCard(String label, String val) {
    return Card(
      margin: const EdgeInsets.only(bottom: 12),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text(label, style: const TextStyle(color: BrandTokens.inkSilver)),
            Text(val, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
          ],
        ),
      ),
    );
  }

  Widget _buildBookings() {
    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: _bookings.length,
      itemBuilder: (_, i) {
        final b = _bookings[i] as Map<String, dynamic>;
        final status = b['status'] as String;
        final ref = b['reference'] as String;
        return Card(
          margin: const EdgeInsets.only(bottom: 12),
          child: Padding(
            padding: const EdgeInsets.all(14),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(ref, style: const TextStyle(color: BrandTokens.brandRed, fontWeight: FontWeight.bold)),
                    Chip(label: Text(status)),
                  ],
                ),
                Text('${b['brand']} ${b['model']} • ${b['customer_name']}'),
                Text('PKR ${b['total_pkr']}', style: const TextStyle(color: BrandTokens.inkSilver)),
                const SizedBox(height: 8),
                if (status == 'requested' || status == 'awaiting_review')
                  ElevatedButton(
                    style: ElevatedButton.styleFrom(backgroundColor: BrandTokens.brandRed),
                    onPressed: () => _transition(ref, 'confirmed'),
                    child: const Text('Confirm Booking'),
                  ),
              ],
            ),
          ),
        );
      },
    );
  }

  Widget _buildFleet() {
    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: _fleet.length,
      itemBuilder: (_, i) {
        final v = _fleet[i] as Map<String, dynamic>;
        return Card(
          margin: const EdgeInsets.only(bottom: 10),
          child: ListTile(
            title: Text('${v['brand']} ${v['model']} ${v['variant']}'),
            subtitle: Text('${v['city']} • ${v['registrationNumber'] ?? 'DEMO'}'),
            trailing: Text(v['dailyPkr'] == null ? 'Quote' : 'PKR ${v['dailyPkr']}'),
          ),
        );
      },
    );
  }

  Widget _buildReports() {
    final r = _report ?? {};
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        const Text('Custom Range Summary (2026-08-01 to 2026-12-31)', style: TextStyle(fontWeight: FontWeight.bold)),
        const SizedBox(height: 12),
        _kpiCard('Total Bookings', '${r['totalBookings'] ?? 0}'),
        _kpiCard('Realized Revenue', 'PKR ${r['realizedRevenuePkr'] ?? 0}'),
        _kpiCard('Pending Pipeline', 'PKR ${r['pendingPipelinePkr'] ?? 0}'),
        _kpiCard('Maintenance Costs', 'PKR ${r['maintenanceCostPkr'] ?? 0}'),
      ],
    );
  }
}
