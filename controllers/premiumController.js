const sequelize = require('../utils/db-connection');
const User = require('../models/user');
const Expense = require('../models/Expenses');
const s3Service = require('../services/s3Service');
const FileDownloads = require('../models/fileDownloads');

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

const downloadExpenses = async (req, res) => {
  try {
    if (!req.user.ispremiumuser) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const expenses = await Expense.findAll({ where: { userId: req.user.id } });

    const csvRows = ['Date,Description,Category,Amount'];
    expenses.forEach((e) => {
      const date = e.createdAt ? new Date(e.createdAt).toISOString().split('T')[0] : '';
      csvRows.push(`${date},"${e.desc}",${e.category},${e.amount}`);
    });
    const stringifiedExpenses = csvRows.join('\n');

    const filename = `Expense-userId-${req.user.id}/${new Date().toISOString()}.csv`;

    const fileURL = await s3Service.uploadToS3(stringifiedExpenses, filename);

    const displayFileName = `Expense_Report_${new Date().toISOString().split('T')[0]}.csv`;

    await FileDownloads.create({
      fileURL: fileURL,
      fileName: displayFileName,
      userId: req.user.id
    });

    res.status(200).json({ fileURL, success: true });
  } catch (err) {
    console.error('S3 Upload Error:', err);
    res.status(500).json({ success: false, message: 'Failed to download expenses' });
  }
};



const getDownloadHistory = async (req, res) => {
  try {
    if (!req.user.ispremiumuser) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const history = await FileDownloads.findAll({
      where: { userId: req.user.id },
      order: [['createdAt', 'DESC']]
    });

    res.status(200).json({ history });
  } catch (err) {
    console.error('Error fetching download history:', err);
    res.status(500).json({ message: 'Failed to load download history' });
  }
};


module.exports = {
  showLeaderBoard,
  downloadExpenses,
  getDownloadHistory
}
