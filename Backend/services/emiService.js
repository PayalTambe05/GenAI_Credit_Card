function convertToEMI(db, userId, txnId, tenure) {
  const user = db.users.find(u => u.id === userId);
  if (!user) return { error: 'user_not_found' };
  const txn = (user.transactions || []).find(t => t.id === txnId);
  if (!txn) return { error: 'txn_not_found' };
  const rate = 0.015; // monthly rate for mock
  const n = parseInt(tenure,10);
  const P = txn.amount;
  const monthly = (P * rate * Math.pow(1+rate, n)) / (Math.pow(1+rate, n)-1);
  const emiId = `emi_${Date.now()}`;
  db.emis.push({ id: emiId, txnId, userId, amount: P, tenure: n, monthly: parseFloat(monthly.toFixed(2)) });
  return { success: true, emi: { id: emiId, monthly: parseFloat(monthly.toFixed(2)), tenure: n } };
}

module.exports = { convertToEMI };
