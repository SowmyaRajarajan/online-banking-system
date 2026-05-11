const mongoose = require('mongoose');

const fixedDepositSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  account: { type: mongoose.Schema.Types.ObjectId, ref: 'Account', required: true },
  amount: { type: Number, required: true },
  durationMonths: { type: Number, required: true },
  interestRate: { type: Number, required: true },
  maturityDate: { type: Date, required: true },
  maturityAmount: { type: Number, required: true },
  status: { type: String, enum: ['active', 'matured', 'withdrawn'], default: 'active' }
}, { timestamps: true });

module.exports = mongoose.model('FixedDeposit', fixedDepositSchema);
