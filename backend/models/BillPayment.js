const mongoose = require('mongoose');

const billPaymentSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  account: { type: mongoose.Schema.Types.ObjectId, ref: 'Account', required: true },
  category: { type: String, enum: ['Electricity', 'Water', 'Internet', 'Gas', 'Mobile Recharge'], required: true },
  billerName: { type: String, required: true },
  amount: { type: Number, required: true },
  paymentDate: { type: Date, default: Date.now },
  referenceId: { type: String, required: true, unique: true },
  status: { type: String, enum: ['success', 'failed'], default: 'success' }
}, { timestamps: true });

module.exports = mongoose.model('BillPayment', billPaymentSchema);
