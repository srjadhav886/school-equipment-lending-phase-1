const Request = require('../models/Request');
const Equipment = require('../models/Equipment');

// @desc    Get all requests
// @route   GET /api/requests
// @access  Private
exports.getRequests = async (req, res) => {
  try {
    let query = {};

    // Students can only see their own requests
    if (req.user.role === 'student') {
      query.user = req.user._id;
    }

    // Staff and admins can see all requests
    const requests = await Request.find(query)
      .populate('user', 'name email role')
      .populate('equipment', 'name category')
      .populate('approvedBy', 'name email')
      .sort({ createdAt: -1 });

    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single request
// @route   GET /api/requests/:id
// @access  Private
exports.getRequestById = async (req, res) => {
  try {
    const request = await Request.findById(req.params.id)
      .populate('user', 'name email role')
      .populate('equipment', 'name category condition quantity availableQuantity')
      .populate('approvedBy', 'name email');

    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    // Check if user has access to this request
    if (req.user.role === 'student' && request.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    res.json(request);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create new request
// @route   POST /api/requests
// @access  Private
exports.createRequest = async (req, res) => {
  try {
    const { equipment, quantity, borrowDate, returnDate, reason } = req.body;

    // Check if equipment exists and is available
    const equipmentItem = await Equipment.findById(equipment);
    if (!equipmentItem) {
      return res.status(404).json({ message: 'Equipment not found' });
    }

    if (equipmentItem.availableQuantity < quantity) {
      return res.status(400).json({
        message: `Only ${equipmentItem.availableQuantity} items available`,
      });
    }

    // Check for overlapping bookings
    const overlappingRequests = await Request.find({
      equipment,
      status: { $in: ['pending', 'approved', 'issued'] },
      $or: [
        {
          borrowDate: { $lte: new Date(returnDate) },
          returnDate: { $gte: new Date(borrowDate) },
        },
      ],
    });

    // Calculate total requested quantity for overlapping period
    const totalRequested = overlappingRequests.reduce(
      (sum, req) => sum + req.quantity,
      0
    );

    if (totalRequested + quantity > equipmentItem.quantity) {
      return res.status(400).json({
        message: 'Requested quantity not available for the selected dates',
      });
    }

    const request = await Request.create({
      user: req.user._id,
      equipment,
      quantity,
      borrowDate,
      returnDate,
      reason,
    });

    const populatedRequest = await Request.findById(request._id)
      .populate('user', 'name email role')
      .populate('equipment', 'name category');

    res.status(201).json(populatedRequest);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update request status
// @route   PUT /api/requests/:id
// @access  Private/Staff/Admin
exports.updateRequest = async (req, res) => {
  try {
    const { status } = req.body;
    const request = await Request.findById(req.params.id);

    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    // Students can only cancel their own pending requests
    if (req.user.role === 'student') {
      if (status !== 'cancelled') {
        return res.status(403).json({ 
          message: 'Students can only cancel their own requests' 
        });
      }
      if (request.user.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Not authorized to update this request' });
      }
      if (request.status !== 'pending') {
        return res.status(400).json({ message: 'Can only cancel pending requests' });
      }
    }

    // Only staff and admin can approve/reject/issue/return
    if (['approved', 'rejected', 'issued', 'returned'].includes(status)) {
      if (!['staff', 'admin'].includes(req.user.role)) {
        return res.status(403).json({ 
          message: 'Only staff and admin can approve, reject, issue, or return equipment' 
        });
      }
    }

    // Handle status changes
    if (status === 'approved') {
      request.status = 'approved';
      request.approvedBy = req.user._id;
      request.approvedAt = new Date();
    } else if (status === 'rejected') {
      request.status = 'rejected';
      request.approvedBy = req.user._id;
      request.approvedAt = new Date();
      request.rejectionReason = req.body.rejectionReason || '';
    } else if (status === 'issued') {
      if (request.status !== 'approved') {
        return res.status(400).json({ message: 'Request must be approved before issuing' });
      }
      request.status = 'issued';
      request.issuedAt = new Date();

      // Update available quantity
      const equipment = await Equipment.findById(request.equipment);
      equipment.availableQuantity -= request.quantity;
      await equipment.save();
    } else if (status === 'returned') {
      if (request.status !== 'issued') {
        return res.status(400).json({ message: 'Request must be issued before returning' });
      }
      request.status = 'returned';
      request.returnedAt = new Date();

      // Update available quantity
      const equipment = await Equipment.findById(request.equipment);
      equipment.availableQuantity += request.quantity;
      await equipment.save();
    } else if (status === 'cancelled') {
      // Students can cancel their own pending requests
      if (req.user.role === 'student' && request.user.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Not authorized' });
      }
      
      // Store original status before changing
      const originalStatus = request.status;
      request.status = 'cancelled';

      // If request was issued, update available quantity
      if (originalStatus === 'issued') {
        const equipment = await Equipment.findById(request.equipment);
        equipment.availableQuantity += request.quantity;
        await equipment.save();
      }
    }

    await request.save();

    const updatedRequest = await Request.findById(request._id)
      .populate('user', 'name email role')
      .populate('equipment', 'name category')
      .populate('approvedBy', 'name email');

    res.json(updatedRequest);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete request
// @route   DELETE /api/requests/:id
// @access  Private
exports.deleteRequest = async (req, res) => {
  try {
    const request = await Request.findById(req.params.id);

    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    // Students can only delete their own pending requests
    if (req.user.role === 'student') {
      if (request.user.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Not authorized' });
      }
      if (request.status !== 'pending') {
        return res.status(400).json({ message: 'Can only delete pending requests' });
      }
    }

    await request.deleteOne();
    res.json({ message: 'Request removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
