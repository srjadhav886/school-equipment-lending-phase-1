const Equipment = require('../models/Equipment');

// @desc    Get all equipment
// @route   GET /api/equipment
// @access  Public
exports.getEquipment = async (req, res) => {
  try {
    const { category, availability, search } = req.query;
    let query = {};

    if (category) {
      query.category = category;
    }

    if (availability === 'available') {
      query.availableQuantity = { $gt: 0 };
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const equipment = await Equipment.find(query).sort({ createdAt: -1 });
    res.json(equipment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single equipment
// @route   GET /api/equipment/:id
// @access  Public
exports.getEquipmentById = async (req, res) => {
  try {
    const equipment = await Equipment.findById(req.params.id);
    if (!equipment) {
      return res.status(404).json({ message: 'Equipment not found' });
    }
    res.json(equipment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create new equipment
// @route   POST /api/equipment
// @access  Private/Admin
exports.createEquipment = async (req, res) => {
  try {
    console.log('Request body received:', req.body);
    
    // Ensure quantity is a valid number
    const quantity = Number(req.body.quantity);
    if (isNaN(quantity) || quantity < 0) {
      return res.status(400).json({ message: 'Quantity must be a valid number >= 0' });
    }
    
    // ALWAYS set availableQuantity - default to quantity for new equipment
    // Check if it was provided, otherwise use quantity
    let availableQuantity;
    if (req.body.availableQuantity !== undefined && 
        req.body.availableQuantity !== null && 
        req.body.availableQuantity !== '') {
      availableQuantity = Number(req.body.availableQuantity);
      if (isNaN(availableQuantity) || availableQuantity < 0) {
        return res.status(400).json({ message: 'Available quantity must be a valid number >= 0' });
      }
    } else {
      // Default to quantity for new equipment
      availableQuantity = quantity;
    }
    
    // Create equipment data object - explicitly set every field including availableQuantity
    const equipmentData = {
      name: req.body.name,
      category: req.body.category,
      condition: req.body.condition || 'good',
      quantity: quantity,
      availableQuantity: availableQuantity, // ALWAYS set - never undefined
      description: req.body.description || '',
    };
    
    // Final check - ensure availableQuantity is definitely set and is a number
    if (availableQuantity === undefined || availableQuantity === null || isNaN(availableQuantity)) {
      availableQuantity = quantity;
    }
    // Force it to be a number and ensure it's never undefined/null
    equipmentData.availableQuantity = Number(availableQuantity) || Number(quantity) || 0;
    
    // Final validation - ensure availableQuantity is a valid number
    if (isNaN(equipmentData.availableQuantity) || equipmentData.availableQuantity < 0) {
      equipmentData.availableQuantity = equipmentData.quantity || 0;
    }
    
    console.log('Creating equipment with data:', JSON.stringify(equipmentData, null, 2));
    console.log('availableQuantity final value:', equipmentData.availableQuantity, 'Type:', typeof equipmentData.availableQuantity);
    console.log('availableQuantity is defined?', equipmentData.availableQuantity !== undefined);
    console.log('availableQuantity is null?', equipmentData.availableQuantity === null);
    
    // Validate the data object one more time before creating
    if (!equipmentData.name || !equipmentData.category || equipmentData.quantity === undefined) {
      return res.status(400).json({ message: 'Missing required fields: name, category, or quantity' });
    }
    
    // Double-check availableQuantity one last time
    if (equipmentData.availableQuantity === undefined || equipmentData.availableQuantity === null) {
      console.error('ERROR: availableQuantity is still undefined/null! Setting to quantity');
      equipmentData.availableQuantity = equipmentData.quantity || 0;
    }
    
    // Create the equipment - availableQuantity is guaranteed to be set
    const equipment = await Equipment.create(equipmentData);
    console.log('Equipment created successfully:', equipment);
    res.status(201).json(equipment);
  } catch (error) {
    console.error('========== ERROR CREATING EQUIPMENT ==========');
    console.error('Error name:', error.name);
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);
    
    if (error.name === 'ValidationError' && error.errors) {
      console.error('Validation errors:');
      Object.keys(error.errors).forEach(key => {
        const err = error.errors[key];
        console.error(`  Field: ${key}`);
        console.error(`  Message: ${err.message}`);
        console.error(`  Value: ${err.value}`);
        console.error(`  Kind: ${err.kind}`);
      });
      
      // Format validation errors for response
      const validationErrors = {};
      Object.keys(error.errors).forEach(key => {
        validationErrors[key] = error.errors[key].message;
      });
      
      return res.status(400).json({ 
        message: 'Validation failed',
        errors: validationErrors
      });
    }
    
    res.status(500).json({ 
      message: error.message || 'Failed to create equipment',
      error: error.name || 'Unknown error'
    });
  }
};

// @desc    Update equipment
// @route   PUT /api/equipment/:id
// @access  Private/Admin
exports.updateEquipment = async (req, res) => {
  try {
    const existingEquipment = await Equipment.findById(req.params.id);
    
    if (!existingEquipment) {
      return res.status(404).json({ message: 'Equipment not found' });
    }
    
    // Handle availableQuantity if not explicitly provided
    if (req.body.availableQuantity === undefined || req.body.availableQuantity === null || req.body.availableQuantity === '') {
      // If quantity is being updated, adjust availableQuantity proportionally
      if (req.body.quantity !== undefined && req.body.quantity !== null) {
        const quantityDiff = Number(req.body.quantity) - existingEquipment.quantity;
        req.body.availableQuantity = Math.max(0, (existingEquipment.availableQuantity || 0) + quantityDiff);
      } else {
        // If quantity is not being updated, keep existing availableQuantity or default to quantity
        req.body.availableQuantity = existingEquipment.availableQuantity !== undefined && existingEquipment.availableQuantity !== null
          ? existingEquipment.availableQuantity
          : existingEquipment.quantity;
      }
    } else {
      // Ensure it's a number
      req.body.availableQuantity = Number(req.body.availableQuantity);
    }
    
    // Ensure quantity is a number if provided
    if (req.body.quantity !== undefined) {
      req.body.quantity = Number(req.body.quantity);
    }
    
    const equipment = await Equipment.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.json(equipment);
  } catch (error) {
    console.error('Error updating equipment:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete equipment
// @route   DELETE /api/equipment/:id
// @access  Private/Admin
exports.deleteEquipment = async (req, res) => {
  try {
    const equipment = await Equipment.findById(req.params.id);

    if (!equipment) {
      return res.status(404).json({ message: 'Equipment not found' });
    }

    await equipment.deleteOne();
    res.json({ message: 'Equipment removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
