const mongoose = require('mongoose');

const accountSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  accountNumber: { type: String, required: true, unique: true },
  type: { type: String, enum: ['savings', 'current'], required: true },
  balance: { type: Number, default: 0 },
  status: { type: String, enum: ['active', 'frozen', 'closed'], default: 'active' }
}, { timestamps: true });

module.exports = mongoose.model('Account', accountSchema);
