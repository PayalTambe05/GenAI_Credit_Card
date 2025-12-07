const { v4: uuidv4 } = require('uuid');

function activateVirtualCard(db, userId, last4) {
  const user = db.users.find(u => u.id === userId);
  if (!user) return { error: 'user_not_found' };
  const card = user.cards.find(c => c.type === 'virtual' && (c.last4 === last4 || !last4));
  if (!card) return { error: 'no_virtual_card' };
  card.status = 'active';
  return { success: true, card };
}

module.exports = { activateVirtualCard };
