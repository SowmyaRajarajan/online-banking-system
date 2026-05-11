const express = require('express');
const router = express.Router();
const { payBill, getMyBills } = require('../controllers/billController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.post('/pay', payBill);
router.get('/', getMyBills);

module.exports = router;
