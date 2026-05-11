const BillPayment = require('../models/BillPayment');
const Account = require('../models/Account');
const Transaction = require('../models/Transaction');
const bcrypt = require('bcryptjs');

const payBill = async (req, res) => {
  const { accountId, category, billerName, amount, pin } = req.body;
  try {
    const user = req.user;
    const isPinMatch = await bcrypt.compare(pin, user.pin);
    if (!isPinMatch) return res.status(401).json({ message: 'Invalid Transaction PIN' });

    const account = await Account.findOne({ _id: accountId, user: user._id });
    if (!account) return res.status(404).json({ message: 'Account not found' });
    if (account.balance < amount) return res.status(400).json({ message: 'Insufficient balance' });

    account.balance -= amount;
    await account.save();

    const referenceId = 'BILL-' + Date.now();

    const billPayment = await BillPayment.create({
      user: user._id,
      account: accountId,
      category,
      billerName,
      amount,
      referenceId
    });

    await Transaction.create({
      referenceId: referenceId,
      account: account._id,
      type: 'debit',
      category: 'bill_payment',
      amount,
      description: `${category} Bill Paid - ${billerName}`,
      closingBalance: account.balance
    });

    res.status(201).json(billPayment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getMyBills = async (req, res) => {
  try {
    const bills = await BillPayment.find({ user: req.user._id }).sort({ paymentDate: -1 });
    res.json(bills);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { payBill, getMyBills };
