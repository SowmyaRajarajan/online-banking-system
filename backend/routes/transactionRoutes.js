const express = require('express');
const router = express.Router();
const { performTransfer, getTransactions, manualDeposit, manualWithdrawal } = require('../controllers/transactionController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.post('/transfer', performTransfer);
router.get('/:accountId', getTransactions);
router.post('/deposit', manualDeposit);
router.post('/withdraw', manualWithdrawal);

module.exports = router;
