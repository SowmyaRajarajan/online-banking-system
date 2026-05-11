const mongoose = require('mongoose');

const beneficiarySchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  accountNumber: { type: String, required: true },
  status: { type: String, enum: ['active', 'deleted'], default: 'active' }
}, { timestamps: true });

// Prevent duplicate beneficiaries for the same user
beneficiarySchema.index({ user: 1, accountNumber: 1 }, { unique: true });

module.exports = mongoose.model('Beneficiary', beneficiarySchema);
