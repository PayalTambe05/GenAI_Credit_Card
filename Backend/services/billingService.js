function generateStatement(db, userId, period = null) {
  const bills = db.bills.filter(b => b.userId === userId && (!period || b.period === period));
  if (!bills.length) {
    // generate a mock bill if not present
    const newBill = { userId, period: period || '2025-12', amount: 5000.00, minimumDue: 500.00, dueDate: '2026-01-20', generated: true };
    db.bills.push(newBill);
    return { success: true, bill: newBill, message: 'Generated statement (mock).' };
  }
  return { success: true, bill: bills[0], message: 'Found existing statement.' };
}

function makePayment(db, userId, amount, type = 'manual') {
  const bill = db.bills.find(b => b.userId === userId);
  if (!bill) return { error: 'no_bill' };
  bill.amount = Math.max(0, bill.amount - amount);
  return { success: true, remaining: bill.amount };
}

module.exports = { generateStatement, makePayment };
