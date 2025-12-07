function blockCard(db, userId, last4) {
  const user = db.users.find(u => u.id === userId);
  if (!user) return { error: 'user_not_found' };
  const card = user.cards.find(c => c.last4 === last4 || c.id.endsWith(last4));
  if (!card) return { error: 'card_not_found' };
  card.status = 'blocked';
  db.blockedCards.push({ userId, cardId: card.id, time: new Date().toISOString() });
  return { success: true, message: 'Card blocked successfully (mock).' };
}

module.exports = { blockCard };
