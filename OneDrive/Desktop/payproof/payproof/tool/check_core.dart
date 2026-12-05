// Plain-Dart checks for PayProof's parsing and matching logic.
// Run with:  dart run tool/check_core.dart
// (Uses no Flutter test runner, so it works even where flutter_tester.exe is blocked.)

import 'package:payproof/core.dart';

int passed = 0;
int failed = 0;

void check(String name, bool Function() body) {
  try {
    if (body()) {
      passed++;
      print('PASS  $name');
    } else {
      failed++;
      print('FAIL  $name');
    }
  } catch (e) {
    failed++;
    print('FAIL  $name  ($e)');
  }
}

BankMessage credit({double amount = 250, String id = '123456789012'}) =>
    BankMessage(message: 'x', amount: amount, transactionId: id, isCredit: true);

void main() {
  // ---- parseMessage ----
  check('reads amount and ID from "UPI Ref No" wording', () {
    final m = PaymentMatcher.parseMessage(
        'Your account has been credited with ₹250. UPI Ref No 123456789012.')!;
    return m.amount == 250.0 && m.transactionId == '123456789012' && m.isCredit;
  });

  check('reads the built-in credit sample', () {
    final m = PaymentMatcher.parseMessage(
        'Your A/c credited with INR 500. UPI Ref: PAY123456')!;
    return m.amount == 500.0 && m.transactionId == 'PAY123456' && m.isCredit;
  });

  check('debit message is not a credit', () {
    final m = PaymentMatcher.parseMessage(
        'Your A/c debited with INR 300. UPI Ref: PAY789012')!;
    return m.amount == 300.0 && !m.isCredit;
  });

  check('amounts with commas are read in full', () {
    final m = PaymentMatcher.parseMessage(
        '₹1,500 credited. UPI Ref 999999999999.')!;
    return m.amount == 1500.0;
  });

  check('decimal amounts are read', () {
    final m = PaymentMatcher.parseMessage(
        'Rs. 99.50 received. Txn ID: AB12CD34EF56')!;
    return m.amount == 99.5 && m.transactionId == 'AB12CD34EF56';
  });

  check('missing ID gives "Not available"', () {
    final m = PaymentMatcher.parseMessage(
        'Your account has been credited with ₹150.')!;
    return m.transactionId == 'Not available';
  });

  check('unrelated text returns null',
      () => PaymentMatcher.parseMessage('Hello, your OTP is 482913') == null);

  check('credit word without an amount returns null',
      () => PaymentMatcher.parseMessage('Your account was credited.') == null);

  // ---- verifyPayment ----
  check('exact amount matches',
      () => PaymentMatcher.verifyPayment(enteredAmount: 250, bankMessage: credit()));

  check('wrong amount does not match',
      () => !PaymentMatcher.verifyPayment(enteredAmount: 700, bankMessage: credit()));

  check('debit never matches', () {
    final debit = BankMessage(
        message: 'x', amount: 250, transactionId: 'A1B2C3D4', isCredit: false);
    return !PaymentMatcher.verifyPayment(enteredAmount: 250, bankMessage: debit);
  });

  check('matching ID passes, ignoring case',
      () => PaymentMatcher.verifyPayment(
          enteredAmount: 250,
          bankMessage: credit(id: 'PAY123456'),
          enteredTransactionId: 'pay123456'));

  check('wrong ID fails even when the amount matches',
      () => !PaymentMatcher.verifyPayment(
          enteredAmount: 250,
          bankMessage: credit(),
          enteredTransactionId: '222222222222'));

  check('empty ID matches on amount alone',
      () => PaymentMatcher.verifyPayment(
          enteredAmount: 250, bankMessage: credit(), enteredTransactionId: '  '));

  check('decimal amount matches',
      () => PaymentMatcher.verifyPayment(
          enteredAmount: 99.5, bankMessage: credit(amount: 99.50)));

  print('');
  print('Result: $passed passed, $failed failed (${passed + failed} checks)');
}