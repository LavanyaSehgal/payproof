class BankMessage {
  final String message;
  final double amount;
  final String transactionId;
  final bool isCredit;

  BankMessage({
    required this.message,
    required this.amount,
    required this.transactionId,
    required this.isCredit,
  });
}

class PaymentMatcher {
  // Extract payment details from a simulated bank SMS.
  static BankMessage? parseMessage(String message) {
    // Accept only messages that indicate a credit or debit.
    final lowerMessage = message.toLowerCase();

    final bool isCredit = lowerMessage.contains('credited') ||
        lowerMessage.contains('received');

    final bool isDebit = lowerMessage.contains('debited') ||
        lowerMessage.contains('sent');

    if (!isCredit && !isDebit) {
      return null;
    }

    // Extract amount (supports commas, e.g. ₹1,500 or Rs. 2,50,000.50).
    final amountRegex = RegExp(
      r'(?:INR|Rs\.?|₹)\s*([0-9][0-9,]*(?:\.[0-9]{1,2})?)',
      caseSensitive: false,
    );

    final amountMatch = amountRegex.firstMatch(message);

    if (amountMatch == null) {
      return null;
    }

    final double? parsedAmount =
        double.tryParse(amountMatch.group(1)!.replaceAll(',', ''));

    if (parsedAmount == null) {
      return null;
    }

    final double amount = parsedAmount;

    // Extract transaction reference. Skips filler words (No, Number, ID)
    // and requires at least 6 characters containing a digit.
    final idRegex = RegExp(
      r'(?:Ref(?:erence)?|Txn|Transaction|UTR|RRN)\.?\s*(?:No\.?|Number|ID)?\s*[:#\-]?\s*((?=[A-Z0-9]*\d)[A-Z0-9]{6,})',
      caseSensitive: false,
    );

    final idMatch = idRegex.firstMatch(message);

    final String transactionId = idMatch?.group(1) ?? 'Not available';

    return BankMessage(
      message: message,
      amount: amount,
      transactionId: transactionId,
      isCredit: isCredit && !isDebit,
    );
  }

  // Match an entered amount against an incoming bank message.
  static bool verifyPayment({
    required double enteredAmount,
    required BankMessage bankMessage,
    String? enteredTransactionId,
  }) {
    if (!bankMessage.isCredit) {
      return false;
    }

    // Compare with a tiny tolerance so decimals like 99.50 match safely.
    if ((enteredAmount - bankMessage.amount).abs() > 0.009) {
      return false;
    }

    if (enteredTransactionId != null &&
        enteredTransactionId.trim().isNotEmpty &&
        enteredTransactionId.trim().toLowerCase() !=
            bankMessage.transactionId.toLowerCase()) {
      return false;
    }

    return true;
  }
}