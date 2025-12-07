function getRewards(db, userId) {
  const user = db.users.find(u => u.id === userId);
  if (!user) return { error: 'user_not_found' };
  return { success: true, points: user.rewards ? user.rewards.points : 0 };
}

module.exports = { getRewards };
