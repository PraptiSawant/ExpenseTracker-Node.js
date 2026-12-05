const sequelize = require('../utils/db-connection'); 
const User = require('../models/user');
const Expense = require('../models/Expenses');

const showLeaderBoard = async (req, res) => {
  try {
    const leaderboardOfUsers = await User.findAll({
      attributes: [
        'id',
        'name',
        ['totalExpense', 'total_cost']
      ],
      order: [[sequelize.literal('totalExpense'), 'DESC']]
    });

    res.status(200).json(leaderboardOfUsers);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to load leaderboard', error: err });
  }
};


module.exports = {
    showLeaderBoard
}
