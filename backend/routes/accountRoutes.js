const express = require('express');
const router = express.Router();
const { getMyAccounts, getAccountDetails } = require('../controllers/accountController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/', getMyAccounts);
router.get('/:id', getAccountDetails);

module.exports = router;
