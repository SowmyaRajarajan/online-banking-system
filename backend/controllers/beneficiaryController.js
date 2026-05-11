const Beneficiary = require('../models/Beneficiary');
const Account = require('../models/Account');

const addBeneficiary = async (req, res) => {
  const { name, accountNumber } = req.body;
  try {
    const accountExists = await Account.findOne({ accountNumber });
    if (!accountExists) {
      return res.status(404).json({ message: 'Account number does not exist in our bank' });
    }

    const myAccounts = await Account.find({ user: req.user._id });
    const isSelf = myAccounts.some(acc => acc.accountNumber === accountNumber);
    if (isSelf) {
      return res.status(400).json({ message: 'Cannot add your own account as beneficiary' });
    }

    const newBeneficiary = await Beneficiary.create({
      user: req.user._id,
      name,
      accountNumber
    });

    res.status(201).json(newBeneficiary);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Beneficiary already exists' });
    }
    res.status(500).json({ message: error.message });
  }
};

const getBeneficiaries = async (req, res) => {
  try {
    const beneficiaries = await Beneficiary.find({ user: req.user._id, status: 'active' });
    res.json(beneficiaries);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteBeneficiary = async (req, res) => {
  try {
    const beneficiary = await Beneficiary.findOne({ _id: req.params.id, user: req.user._id });
    if (!beneficiary) {
      return res.status(404).json({ message: 'Beneficiary not found' });
    }

    beneficiary.status = 'deleted';
    await beneficiary.save();
    res.json({ message: 'Beneficiary deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { addBeneficiary, getBeneficiaries, deleteBeneficiary };
