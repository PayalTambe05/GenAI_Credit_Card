function trackCardDelivery(db, userId, cardType, last4) {
  const user = db.users.find(u => u.id === userId);
  if (!user) return { error: 'user_not_found' };
  const card = user.cards.find(c => (cardType ? c.type === cardType : true) && (!last4 || c.last4 === last4));
  if (!card) return { error: 'card_not_found' };
  const delivery = card.delivery || { status: 'delivered', eta: null, tracking: null };
  return { success: true, card: { id: card.id, type: card.type, last4: card.last4, status: card.status, delivery } };
}

module.exports = { trackCardDelivery };
