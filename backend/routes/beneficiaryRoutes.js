const express = require('express');
const router = express.Router();
const { addBeneficiary, getBeneficiaries, deleteBeneficiary } = require('../controllers/beneficiaryController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.route('/')
  .post(addBeneficiary)
  .get(getBeneficiaries);

router.route('/:id')
  .delete(deleteBeneficiary);

module.exports = router;
