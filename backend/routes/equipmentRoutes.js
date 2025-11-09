const express = require('express');
const router = express.Router();
const {
  getEquipment,
  getEquipmentById,
  createEquipment,
  updateEquipment,
  deleteEquipment,
} = require('../controllers/equipmentController');
const { protect, authorize } = require('../middleware/auth');

router.route('/').get(getEquipment).post(protect, authorize('admin'), createEquipment);
router
  .route('/:id')
  .get(getEquipmentById)
  .put(protect, authorize('admin'), updateEquipment)
  .delete(protect, authorize('admin'), deleteEquipment);

module.exports = router;
