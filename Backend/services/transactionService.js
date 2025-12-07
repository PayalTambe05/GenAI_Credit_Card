function listTransactions(db, userId, count = 5) {
  const user = db.users.find(u => u.id === userId);
  if (!user) return { error: 'user_not_found' };
  const txns = (user.transactions || []).slice(-count).reverse();
  return { success: true, transactions: txns };
}

module.exports = { listTransactions };
