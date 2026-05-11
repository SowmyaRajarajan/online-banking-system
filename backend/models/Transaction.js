const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  referenceId: { type: String, required: true, unique: true },
  account: { type: mongoose.Schema.Types.ObjectId, ref: 'Account', required: true },
  type: { type: String, enum: ['credit', 'debit'], required: true },
  category: { type: String, enum: ['transfer', 'deposit', 'withdrawal', 'bill_payment', 'loan_disbursement', 'fd_creation', 'loan_emi', 'fd_maturity'], required: true },
  amount: { type: Number, required: true },
  description: { type: String },
  closingBalance: { type: Number, required: true },
  status: { type: String, enum: ['success', 'failed', 'pending'], default: 'success' },
  relatedAccount: { type: String }, // e.g., Beneficiary Account Number or self Account Number if transfer
}, { timestamps: true });

module.exports = mongoose.model('Transaction', transactionSchema);
