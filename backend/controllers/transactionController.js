const Transaction = require('../models/Transaction');
const Account = require('../models/Account');
const bcrypt = require('bcryptjs');

const performTransfer = async (req, res) => {
  let { fromAccountId, toAccountNumber, amount, pin, description } = req.body;
  amount = Number(amount);

  try {
    const user = req.user;
    
    if (user.status !== 'active') {
      return res.status(403).json({ message: 'User account is not active' });
    }

    // Verify PIN
    const isPinMatch = await bcrypt.compare(pin, user.pin);
    if (!isPinMatch) {
      user.failedPinAttempts += 1;
      if (user.failedPinAttempts >= 3) {
        user.status = 'locked';
        await user.save();
        return res.status(403).json({ message: 'Account locked due to multiple failed PIN attempts. Contact Admin.' });
      }
      await user.save();
      return res.status(401).json({ message: 'Invalid Transaction PIN' });
    }

    // Reset failed PIN attempts on success
    user.failedPinAttempts = 0;
    await user.save();

    if (amount <= 0) {
      return res.status(400).json({ message: 'Transfer amount must be greater than zero' });
    }

    const fromAccount = await Account.findOne({ _id: fromAccountId, user: user._id });
    if (!fromAccount) {
      return res.status(404).json({ message: 'Source account not found' });
    }
    
    if (fromAccount.balance < amount) {
      return res.status(400).json({ message: 'Insufficient balance' });
    }

    const toAccount = await Account.findOne({ accountNumber: toAccountNumber });
    if (!toAccount) {
      return res.status(404).json({ message: 'Destination account not found' });
    }

    if (fromAccount.accountNumber === toAccountNumber) {
      return res.status(400).json({ message: 'Cannot transfer to the same account' });
    }

    // Perform transfer (Atomic update isn't strictly necessary for a simple project but we simulate it)
    fromAccount.balance -= amount;
    await fromAccount.save();

    toAccount.balance += amount;
    await toAccount.save();

    // Create Transactions
    const debitTx = await Transaction.create({
      referenceId: 'TRX-' + Date.now() + '-D',
      account: fromAccount._id,
      type: 'debit',
      category: 'transfer',
      amount,
      description: description || `Transfer to ${toAccountNumber}`,
      closingBalance: fromAccount.balance,
      relatedAccount: toAccountNumber
    });

    await Transaction.create({
      referenceId: 'TRX-' + Date.now() + '-C',
      account: toAccount._id,
      type: 'credit',
      category: 'transfer',
      amount,
      description: `Transfer from ${fromAccount.accountNumber}`,
      closingBalance: toAccount.balance,
      relatedAccount: fromAccount.accountNumber
    });

    res.json(debitTx);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getTransactions = async (req, res) => {
  const { accountId } = req.params;
  try {
    const account = await Account.findOne({ _id: accountId, user: req.user._id });
    if (!account) {
      return res.status(404).json({ message: 'Account not found' });
    }

    const transactions = await Transaction.find({ account: accountId }).sort({ createdAt: -1 });
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const manualDeposit = async (req, res) => {
  const { accountId, amount, description } = req.body;
  try {
    const account = await Account.findOne({ _id: accountId, user: req.user._id });
    if (!account) return res.status(404).json({ message: 'Account not found' });

    account.balance += Number(amount);
    await account.save();

    const tx = await Transaction.create({
      referenceId: 'DEP-' + Date.now(),
      account: account._id,
      type: 'credit',
      category: 'deposit',
      amount: Number(amount),
      description: description || 'Simulated Deposit',
      closingBalance: account.balance
    });

    res.json(tx);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const manualWithdrawal = async (req, res) => {
  const { accountId, amount, pin, description } = req.body;
  try {
    const user = req.user;
    const isPinMatch = await bcrypt.compare(pin, user.pin);
    if (!isPinMatch) return res.status(401).json({ message: 'Invalid Transaction PIN' });

    const account = await Account.findOne({ _id: accountId, user: user._id });
    if (!account) return res.status(404).json({ message: 'Account not found' });

    if (account.balance < amount) return res.status(400).json({ message: 'Insufficient balance' });

    account.balance -= Number(amount);
    await account.save();

    const tx = await Transaction.create({
      referenceId: 'WD-' + Date.now(),
      account: account._id,
      type: 'debit',
      category: 'withdrawal',
      amount: Number(amount),
      description: description || 'Simulated Withdrawal',
      closingBalance: account.balance
    });

    res.json(tx);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { performTransfer, getTransactions, manualDeposit, manualWithdrawal };
