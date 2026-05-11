const User = require('../models/User');
const Account = require('../models/Account');
const Loan = require('../models/Loan');

const getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ role: 'user' });
    const pendingApprovals = await User.countDocuments({ role: 'user', status: 'pending' });
    const accounts = await Account.find({});
    const totalLiquidity = accounts.reduce((acc, account) => acc + account.balance, 0);
    const activeAccounts = await Account.countDocuments({ status: 'active' });
    const loans = await Loan.find({ status: 'approved' });
    const totalLoansIssued = loans.reduce((acc, loan) => acc + loan.amount, 0);

    res.json({
      totalUsers,
      pendingApprovals,
      totalLiquidity,
      activeAccounts,
      totalLoansIssued
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({ role: 'user' }).select('-password -pin');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateUserStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.status = status;
    if (status === 'active') {
      user.failedLoginAttempts = 0;
      user.failedPinAttempts = 0;
    }
    
    await user.save();
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getAllLoans = async (req, res) => {
  try {
    const loans = await Loan.find().populate('user', 'name email');
    res.json(loans);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateLoanStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const loan = await Loan.findById(req.params.id);

    if (!loan) {
      return res.status(404).json({ message: 'Loan not found' });
    }

    loan.status = status;
    
    // If approved, credit to user account
    if (status === 'approved' && !loan.disbursedDate) {
      loan.disbursedDate = Date.now();
      const account = await Account.findById(loan.account);
      account.balance += loan.amount;
      await account.save();

      // create transaction record
      const Transaction = require('../models/Transaction');
      await Transaction.create({
        referenceId: 'LOAN-' + Date.now(),
        account: account._id,
        type: 'credit',
        category: 'loan_disbursement',
        amount: loan.amount,
        description: 'Loan Disbursement',
        closingBalance: account.balance
      });
    }

    await loan.save();
    res.json(loan);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getDashboardStats,
  getAllUsers,
  updateUserStatus,
  getAllLoans,
  updateLoanStatus
};
