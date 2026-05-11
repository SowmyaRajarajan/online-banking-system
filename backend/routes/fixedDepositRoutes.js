const express = require('express');
const router = express.Router();
const { createFD, getMyFDs } = require('../controllers/fixedDepositController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.post('/create', createFD);
router.get('/', getMyFDs);

module.exports = router;
