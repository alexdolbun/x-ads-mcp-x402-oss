const balances = {};
const turnovers = {};

module.exports = {
  getBalance(userId) {
    return balances[userId] || 0;
  },
  getTurnover(userId) {
    return turnovers[userId] || 0;
  },
  credit(userId, usd) {
    balances[userId] = (balances[userId] || 0) + usd;
    turnovers[userId] = (turnovers[userId] || 0) + usd;
  },
  debit(userId, usd) {
    if ((balances[userId] || 0) < usd) throw new Error('Insufficient balance');
    balances[userId] -= usd;
  }
};
