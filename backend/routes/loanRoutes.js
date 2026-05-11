const express = require('express');
const router = express.Router();
const { applyLoan, getMyLoans } = require('../controllers/loanController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.post('/apply', applyLoan);
router.get('/', getMyLoans);

module.exports = router;
