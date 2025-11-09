const express = require('express');
const router = express.Router();
const {
  getRequests,
  getRequestById,
  createRequest,
  updateRequest,
  deleteRequest,
} = require('../controllers/requestController');
const { protect, authorize } = require('../middleware/auth');

// All authenticated users can create requests (students, staff, admin)
router.route('/').get(protect, getRequests).post(protect, createRequest);
router
  .route('/:id')
  .get(protect, getRequestById)
  // All authenticated users can update (students can cancel, staff/admin can approve/reject/issue/return)
  // Role restrictions are handled in the controller
  .put(protect, updateRequest)
  .delete(protect, deleteRequest);

module.exports = router;
