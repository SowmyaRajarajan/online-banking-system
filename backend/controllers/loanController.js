const Loan = require('../models/Loan');

const applyLoan = async (req, res) => {
  const { accountId, amount, tenureMonths } = req.body;
  try {
    const interestRate = 10; // Fixed 10% flat
    const totalAmountToRepay = amount + (amount * (interestRate / 100) * (tenureMonths / 12));
    const emi = totalAmountToRepay / tenureMonths;

    const loan = await Loan.create({
      user: req.user._id,
      account: accountId,
      amount,
      tenureMonths,
      emi,
      totalAmountToRepay,
      remainingBalance: totalAmountToRepay
    });

    res.status(201).json(loan);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getMyLoans = async (req, res) => {
  try {
    const loans = await Loan.find({ user: req.user._id });
    res.json(loans);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { applyLoan, getMyLoans };
