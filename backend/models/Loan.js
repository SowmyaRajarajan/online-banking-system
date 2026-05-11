const mongoose = require('mongoose');

const loanSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  account: { type: mongoose.Schema.Types.ObjectId, ref: 'Account', required: true },
  amount: { type: Number, required: true },
  tenureMonths: { type: Number, required: true, enum: [6, 12, 24] },
  emi: { type: Number, required: true },
  totalAmountToRepay: { type: Number, required: true },
  remainingBalance: { type: Number, required: true },
  status: { type: String, enum: ['pending', 'approved', 'rejected', 'completed'], default: 'pending' },
  disbursedDate: { type: Date }
}, { timestamps: true });

module.exports = mongoose.model('Loan', loanSchema);
