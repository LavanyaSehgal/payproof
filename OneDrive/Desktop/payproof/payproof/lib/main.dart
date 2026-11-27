

import 'package:flutter/material.dart';

import 'screens/check_payment.dart';
import 'screens/bank_messages.dart';
import 'services/payment_storage.dart';

const Color appGreen = Color(0xFF176B57);
const Color lightBackground = Color(0xFFF4F8F6);
const Color darkText = Color(0xFF1C2925);

void main() {
  runApp(const PayProofApp());
}

class PayProofApp extends StatelessWidget {
  const PayProofApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      debugShowCheckedModeBanner: false,
      title: 'PayProof',
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(seedColor: appGreen),
        useMaterial3: true,
        scaffoldBackgroundColor: lightBackground,
        appBarTheme: const AppBarTheme(
          backgroundColor: appGreen,
          foregroundColor: Colors.white,
          elevation: 0,
        ),
      ),
      home: const HomeScreen(),
    );
  }
}

// HOME DASHBOARD

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  late Future<List<Map<String, dynamic>>> payments;

  @override
  void initState() {
    super.initState();
    payments = PaymentStorage.getPayments();
  }

  Future<void> openScreen(Widget screen) async {
    await Navigator.push(
      context,
      MaterialPageRoute(builder: (context) => screen),
    );

    if (!mounted) return;

    setState(() {
      payments = PaymentStorage.getPayments();
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: FutureBuilder<List<Map<String, dynamic>>>(
          future: payments,
          builder: (context, snapshot) {
            final records = snapshot.data ?? [];

            final int total = records.length;

            final int successful =
                records.where((p) => p['status'] == 'Received').length;

            // Not Found + Already Used both count as failed checks.
            final int failed = records
                .where((p) =>
                    p['status'] == 'Not Found' ||
                    p['status'] == 'Already Used')
                .length;

            final double totalAmount = records
                .where((p) => p['status'] == 'Received')
                .fold(
                  0.0,
                  (sum, p) =>
                      sum + (double.tryParse(p['amount'].toString()) ?? 0.0),
                );

            return SingleChildScrollView(
              padding: const EdgeInsets.all(22),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  // APP BRANDING
                  Row(
                    children: [
                      Container(
                        padding: const EdgeInsets.all(13),
                        decoration: BoxDecoration(
                          color: appGreen,
                          borderRadius: BorderRadius.circular(17),
                          boxShadow: [
                            BoxShadow(
                              color: appGreen.withOpacity(0.18),
                              blurRadius: 12,
                              offset: const Offset(0, 5),
                            ),
                          ],
                        ),
                        child: const Icon(
                          Icons.verified_user,
                          color: Colors.white,
                          size: 32,
                        ),
                      ),
                      const SizedBox(width: 14),
                      const Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            'PayProof',
                            style: TextStyle(
                              fontSize: 27,
                              fontWeight: FontWeight.bold,
                              color: appGreen,
                            ),
                          ),
                          Text(
                            'Verify every payment',
                            style: TextStyle(color: Colors.grey, fontSize: 14),
                          ),
                        ],
                      ),
                    ],
                  ),

                  const SizedBox(height: 32),

                  const Text(
                    'Welcome, Shopkeeper!',
                    style: TextStyle(
                      fontSize: 26,
                      fontWeight: FontWeight.bold,
                      color: darkText,
                    ),
                  ),
                  const SizedBox(height: 8),
                  const Text(
                    'Check incoming payments quickly and confidently.',
                    style: TextStyle(fontSize: 15, color: Colors.grey),
                  ),

                  const SizedBox(height: 30),

                  const Text(
                    'Payment Dashboard',
                    style: TextStyle(
                      fontSize: 21,
                      fontWeight: FontWeight.bold,
                      color: darkText,
                    ),
                  ),
                  const SizedBox(height: 16),

                  if (snapshot.connectionState == ConnectionState.waiting)
                    const Center(
                      child: Padding(
                        padding: EdgeInsets.all(20),
                        child: CircularProgressIndicator(),
                      ),
                    )
                  else if (snapshot.hasError)
                    const Text('Unable to load dashboard statistics.')
                  else ...[
                    Row(
                      children: [
                        Expanded(
                          child: StatCard(
                            title: 'Total Verifications',
                            value: '$total',
                            icon: Icons.receipt_long,
                            color: Colors.blue,
                            background: const Color(0xFFEAF3FF),
                          ),
                        ),
                        const SizedBox(width: 14),
                        Expanded(
                          child: StatCard(
                            title: 'Successful',
                            value: '$successful',
                            icon: Icons.check_circle,
                            color: const Color(0xFF269B5C),
                            background: const Color(0xFFE8F7EE),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 14),
                    Row(
                      children: [
                        Expanded(
                          child: StatCard(
                            title: 'Failed Checks',
                            value: '$failed',
                            icon: Icons.cancel,
                            color: const Color(0xFFE74C3C),
                            background: const Color(0xFFFFEEEE),
                          ),
                        ),
                        const SizedBox(width: 14),
                        Expanded(
                          child: StatCard(
                            title: 'Amount Received',
                            value: '₹${totalAmount.toStringAsFixed(0)}',
                            icon: Icons.account_balance_wallet,
                            color: appGreen,
                            background: const Color(0xFFE5F3EF),
                          ),
                        ),
                      ],
                    ),
                  ],

                  const SizedBox(height: 30),

                  // MAIN PAYMENT CARD
                  Container(
                    width: double.infinity,
                    padding: const EdgeInsets.all(25),
                    decoration: BoxDecoration(
                      gradient: const LinearGradient(
                        colors: [Color(0xFF176B57), Color(0xFF104D40)],
                        begin: Alignment.topLeft,
                        end: Alignment.bottomRight,
                      ),
                      borderRadius: BorderRadius.circular(24),
                      boxShadow: [
                        BoxShadow(
                          color: appGreen.withOpacity(0.20),
                          blurRadius: 18,
                          offset: const Offset(0, 8),
                        ),
                      ],
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Container(
                          padding: const EdgeInsets.all(12),
                          decoration: BoxDecoration(
                            color: Colors.white.withOpacity(0.15),
                            borderRadius: BorderRadius.circular(14),
                          ),
                          child: const Icon(
                            Icons.account_balance_wallet_outlined,
                            color: Colors.white,
                            size: 32,
                          ),
                        ),
                        const SizedBox(height: 20),
                        const Text(
                          'Did you receive a payment?',
                          style: TextStyle(
                            color: Colors.white,
                            fontSize: 22,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                        const SizedBox(height: 9),
                        const Text(
                          'Verify the payment using your bank message.',
                          style: TextStyle(color: Colors.white70, fontSize: 15),
                        ),
                        const SizedBox(height: 24),
                        SizedBox(
                          width: double.infinity,
                          child: ElevatedButton(
                            style: ElevatedButton.styleFrom(
                              backgroundColor: Colors.white,
                              foregroundColor: appGreen,
                              elevation: 0,
                              padding:
                                  const EdgeInsets.symmetric(vertical: 17),
                              shape: RoundedRectangleBorder(
                                borderRadius: BorderRadius.circular(30),
                              ),
                            ),
                            onPressed: () =>
                                openScreen(const CheckPaymentScreen()),
                            child: const Text(
                              'Check Payment',
                              style: TextStyle(
                                fontSize: 16,
                                fontWeight: FontWeight.bold,
                              ),
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),

                  const SizedBox(height: 15),

                  // SIMULATE BANK MESSAGES BUTTON
                  SizedBox(
                    width: double.infinity,
                    child: OutlinedButton.icon(
                      style: OutlinedButton.styleFrom(
                        foregroundColor: appGreen,
                        side: const BorderSide(color: appGreen, width: 1.2),
                        padding: const EdgeInsets.symmetric(vertical: 16),
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(30),
                        ),
                      ),
                      onPressed: () => openScreen(const BankMessagesScreen()),
                      icon: const Icon(Icons.message_outlined),
                      label: const Text(
                        'Simulate Bank Messages',
                        style: TextStyle(
                          fontSize: 15,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                    ),
                  ),

                  const SizedBox(height: 30),

                  const Text(
                    'Quick Actions',
                    style: TextStyle(
                      fontSize: 20,
                      fontWeight: FontWeight.bold,
                      color: darkText,
                    ),
                  ),
                  const SizedBox(height: 15),

                  Card(
                    elevation: 0,
                    color: Colors.white,
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(18),
                      side: BorderSide(color: Colors.grey.shade200),
                    ),
                    child: ListTile(
                      contentPadding: const EdgeInsets.symmetric(
                        horizontal: 18,
                        vertical: 12,
                      ),
                      leading: Container(
                        padding: const EdgeInsets.all(12),
                        decoration: BoxDecoration(
                          color: const Color(0xFFE5F3EF),
                          borderRadius: BorderRadius.circular(14),
                        ),
                        child: const Icon(
                          Icons.history,
                          color: appGreen,
                          size: 26,
                        ),
                      ),
                      title: const Text(
                        'Payment History',
                        style: TextStyle(
                          fontWeight: FontWeight.bold,
                          fontSize: 16,
                        ),
                      ),
                      subtitle: const Text('View previous payment checks'),
                      trailing: const Icon(
                        Icons.arrow_forward_ios,
                        size: 17,
                        color: appGreen,
                      ),
                      onTap: () => openScreen(const PaymentHistoryScreen()),
                    ),
                  ),

                  const SizedBox(height: 25),

                  const Center(
                    child: Text(
                      'PayProof • Smart Payment Verification',
                      style: TextStyle(color: Colors.grey, fontSize: 12),
                    ),
                  ),
                  const SizedBox(height: 12),
                ],
              ),
            );
          },
        ),
      ),
    );
  }
}

// DASHBOARD STATISTICS CARD

class StatCard extends StatelessWidget {
  final String title;
  final String value;
  final IconData icon;
  final Color color;
  final Color background;

  const StatCard({
    super.key,
    required this.title,
    required this.value,
    required this.icon,
    required this.color,
    required this.background,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(17),
      decoration: BoxDecoration(
        color: background,
        borderRadius: BorderRadius.circular(19),
        border: Border.all(color: color.withOpacity(0.10)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(
            padding: const EdgeInsets.all(9),
            decoration: BoxDecoration(
              color: Colors.white.withOpacity(0.85),
              shape: BoxShape.circle,
            ),
            child: Icon(icon, color: color, size: 24),
          ),
          const SizedBox(height: 14),
          Text(
            value,
            style: const TextStyle(
              fontSize: 25,
              fontWeight: FontWeight.bold,
              color: darkText,
            ),
          ),
          const SizedBox(height: 5),
          Text(
            title,
            style: TextStyle(
              fontSize: 12,
              color: Colors.grey.shade700,
              fontWeight: FontWeight.w500,
            ),
          ),
        ],
      ),
    );
  }
}

// PAYMENT HISTORY SCREEN

class PaymentHistoryScreen extends StatefulWidget {
  const PaymentHistoryScreen({super.key});

  @override
  State<PaymentHistoryScreen> createState() => _PaymentHistoryScreenState();
}

class _PaymentHistoryScreenState extends State<PaymentHistoryScreen> {
  late Future<List<Map<String, dynamic>>> payments;

  String selectedFilter = 'All';

  @override
  void initState() {
    super.initState();
    payments = PaymentStorage.getPayments();
  }

  String formatDate(dynamic value) {
    final date = DateTime.tryParse(value?.toString() ?? '');
    if (date == null) return 'Date unavailable';

    final d = date.toLocal();
    final day = d.day.toString().padLeft(2, '0');
    final month = d.month.toString().padLeft(2, '0');
    final hour = d.hour.toString().padLeft(2, '0');
    final minute = d.minute.toString().padLeft(2, '0');

    return '$day/$month/${d.year}  $hour:$minute';
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: lightBackground,
      appBar: AppBar(
        title: const Text(
          'Payment History',
          style: TextStyle(fontWeight: FontWeight.bold),
        ),
        backgroundColor: appGreen,
        foregroundColor: Colors.white,
      ),
      body: FutureBuilder<List<Map<String, dynamic>>>(
        future: payments,
        builder: (context, snapshot) {
          if (snapshot.connectionState == ConnectionState.waiting) {
            return const Center(child: CircularProgressIndicator());
          }

          if (snapshot.hasError) {
            return const Center(child: Text('Unable to load payment history.'));
          }

          final records = snapshot.data ?? [];

          if (records.isEmpty) {
            return Center(
              child: Padding(
                padding: const EdgeInsets.all(30),
                child: Column(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Container(
                      padding: const EdgeInsets.all(25),
                      decoration: const BoxDecoration(
                        color: Color(0xFFE5F3EF),
                        shape: BoxShape.circle,
                      ),
                      child: const Icon(
                        Icons.history,
                        color: appGreen,
                        size: 55,
                      ),
                    ),
                    const SizedBox(height: 20),
                    const Text(
                      'No Payment History Yet',
                      style: TextStyle(
                        fontSize: 21,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    const SizedBox(height: 9),
                    const Text(
                      'Your previous payment verifications '
                      'will appear here.',
                      textAlign: TextAlign.center,
                      style: TextStyle(color: Colors.grey, fontSize: 14),
                    ),
                  ],
                ),
              ),
            );
          }

          final filteredRecords = records.where((payment) {
            if (selectedFilter == 'All') return true;
            return payment['status'] == selectedFilter;
          }).toList();

          final receivedCount =
              records.where((p) => p['status'] == 'Received').length;
          final failedCount =
              records.where((p) => p['status'] == 'Not Found').length;
          final reusedCount =
              records.where((p) => p['status'] == 'Already Used').length;

          return ListView(
            padding: const EdgeInsets.all(18),
            children: [
              // SUMMARY
              Container(
                padding: const EdgeInsets.all(20),
                decoration: BoxDecoration(
                  color: appGreen,
                  borderRadius: BorderRadius.circular(20),
                ),
                child: Row(
                  children: [
                    const Icon(Icons.receipt_long, color: Colors.white, size: 35),
                    const SizedBox(width: 15),
                    Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text(
                          'Total Verifications',
                          style: TextStyle(color: Colors.white70, fontSize: 14),
                        ),
                        const SizedBox(height: 5),
                        Text(
                          '${records.length}',
                          style: const TextStyle(
                            color: Colors.white,
                            fontSize: 27,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              ),

              const SizedBox(height: 18),

              // COUNT CARDS
              Row(
                children: [
                  Expanded(
                    child: _buildCountCard('Received', receivedCount, Colors.green),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: _buildCountCard('Not Found', failedCount, Colors.red),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: _buildCountCard(
                      'Already Used',
                      reusedCount,
                      Colors.orange,
                    ),
                  ),
                ],
              ),

              const SizedBox(height: 25),

              const Text(
                'Recent Transactions',
                style: TextStyle(
                  fontSize: 20,
                  fontWeight: FontWeight.bold,
                  color: darkText,
                ),
              ),

              const SizedBox(height: 14),

              // FILTER BUTTONS
              Wrap(
                spacing: 9,
                runSpacing: 9,
                children: [
                  _buildFilterButton('All'),
                  _buildFilterButton('Received'),
                  _buildFilterButton('Not Found'),
                  _buildFilterButton('Already Used'),
                ],
              ),

              const SizedBox(height: 18),

              if (filteredRecords.isEmpty)
                const Padding(
                  padding: EdgeInsets.all(25),
                  child: Center(
                    child: Text(
                      'No transactions found for this filter.',
                      style: TextStyle(color: Colors.black54, fontSize: 14),
                    ),
                  ),
                ),

              ...filteredRecords.map((payment) {
                final String status =
                    payment['status']?.toString() ?? 'Not Found';
                final bool received = status == 'Received';
                final bool reused = status == 'Already Used';

                final Color statusColor = received
                    ? Colors.green
                    : reused
                        ? Colors.orange
                        : Colors.red;

                final Color statusBackground = received
                    ? const Color(0xFFE8F7EE)
                    : reused
                        ? const Color(0xFFFFF3E0)
                        : const Color(0xFFFFEEEE);

                final IconData statusIcon = received
                    ? Icons.check_circle
                    : reused
                        ? Icons.warning_amber_rounded
                        : Icons.cancel;

                return Container(
                  margin: const EdgeInsets.only(bottom: 14),
                  padding: const EdgeInsets.all(17),
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(18),
                    border: Border.all(color: Colors.grey.shade200),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        children: [
                          CircleAvatar(
                            backgroundColor: statusBackground,
                            child: Icon(statusIcon, color: statusColor),
                          ),
                          const SizedBox(width: 12),
                          Expanded(
                            child: Text(
                              '₹${payment['amount']}',
                              style: const TextStyle(
                                fontSize: 22,
                                fontWeight: FontWeight.bold,
                                color: darkText,
                              ),
                            ),
                          ),
                          Container(
                            padding: const EdgeInsets.symmetric(
                              horizontal: 11,
                              vertical: 7,
                            ),
                            decoration: BoxDecoration(
                              color: statusBackground,
                              borderRadius: BorderRadius.circular(20),
                            ),
                            child: Text(
                              status,
                              style: TextStyle(
                                color: statusColor,
                                fontSize: 12,
                                fontWeight: FontWeight.bold,
                              ),
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 16),
                      Divider(color: Colors.grey.shade200),
                      const SizedBox(height: 8),
                      Row(
                        children: [
                          const Icon(
                            Icons.receipt_outlined,
                            size: 17,
                            color: Colors.grey,
                          ),
                          const SizedBox(width: 9),
                          Expanded(
                            child: Text(
                              'Transaction ID: ${payment['transactionId']}',
                              style: const TextStyle(
                                fontSize: 13,
                                color: Colors.black54,
                              ),
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 12),
                      Row(
                        children: [
                          const Icon(
                            Icons.calendar_today_outlined,
                            size: 17,
                            color: Colors.grey,
                          ),
                          const SizedBox(width: 9),
                          Text(
                            formatDate(payment['date']),
                            style: const TextStyle(
                              fontSize: 13,
                              color: Colors.black54,
                            ),
                          ),
                        ],
                      ),
                    ],
                  ),
                );
              }),
            ],
          );
        },
      ),
    );
  }

  // FILTER BUTTON
  Widget _buildFilterButton(String filter) {
    final isSelected = selectedFilter == filter;

    return ChoiceChip(
      label: Text(filter),
      selected: isSelected,
      selectedColor: appGreen,
      backgroundColor: Colors.white,
      labelStyle: TextStyle(
        color: isSelected ? Colors.white : Colors.black87,
        fontWeight: FontWeight.w600,
      ),
      onSelected: (selected) {
        setState(() {
          selectedFilter = filter;
        });
      },
    );
  }

  // COUNT CARD
  Widget _buildCountCard(String title, int count, Color color) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(15),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            '$count',
            style: TextStyle(
              fontSize: 24,
              fontWeight: FontWeight.bold,
              color: color,
            ),
          ),
          const SizedBox(height: 5),
          Text(
            title,
            style: const TextStyle(fontSize: 13, color: Colors.black54),
          ),
        ],
      ),
    );
  }
}