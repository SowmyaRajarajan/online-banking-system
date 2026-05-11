const express = require('express');
const router = express.Router();
const { 
  getDashboardStats, 
  getAllUsers, 
  updateUserStatus, 
  getAllLoans, 
  updateLoanStatus 
} = require('../controllers/adminController');
const { protect, admin } = require('../middleware/authMiddleware');

router.use(protect, admin);

router.get('/stats', getDashboardStats);
router.get('/users', getAllUsers);
router.put('/users/:id/status', updateUserStatus);
router.get('/loans', getAllLoans);
router.put('/loans/:id/status', updateLoanStatus);

module.exports = router;
