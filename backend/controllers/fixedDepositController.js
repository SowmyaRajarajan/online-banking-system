const FixedDeposit = require('../models/FixedDeposit');
const Account = require('../models/Account');
const Transaction = require('../models/Transaction');

const createFD = async (req, res) => {
  const { accountId, amount, durationMonths } = req.body;
  try {
    const account = await Account.findOne({ _id: accountId, user: req.user._id });
    if (!account) return res.status(404).json({ message: 'Account not found' });
    if (account.balance < amount) return res.status(400).json({ message: 'Insufficient balance' });

    const interestRate = 6.5; // 6.5% interest
    const maturityAmount = amount + (amount * (interestRate / 100) * (durationMonths / 12));
    const maturityDate = new Date();
    maturityDate.setMonth(maturityDate.getMonth() + durationMonths);

    account.balance -= amount;
    await account.save();

    const fd = await FixedDeposit.create({
      user: req.user._id,
      account: accountId,
      amount,
      durationMonths,
      interestRate,
      maturityDate,
      maturityAmount
    });

    await Transaction.create({
      referenceId: 'FD-' + Date.now(),
      account: account._id,
      type: 'debit',
      category: 'fd_creation',
      amount,
      description: `FD Creation for ${durationMonths} months`,
      closingBalance: account.balance
    });

    res.status(201).json(fd);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getMyFDs = async (req, res) => {
  try {
    const fds = await FixedDeposit.find({ user: req.user._id });
    res.json(fds);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createFD, getMyFDs };
