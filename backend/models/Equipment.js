const mongoose = require('mongoose');

const equipmentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add equipment name'],
    trim: true,
  },
  category: {
    type: String,
    required: [true, 'Please add category'],
    enum: ['sports', 'lab', 'camera', 'musical', 'project', 'other'],
    trim: true,
  },
  condition: {
    type: String,
    required: [true, 'Please add condition'],
    enum: ['excellent', 'good', 'fair', 'poor'],
    default: 'good',
  },
  quantity: {
    type: Number,
    required: [true, 'Please add quantity'],
    min: 0,
  },
  availableQuantity: {
    type: Number,
    min: 0,
  },
  description: {
    type: String,
    trim: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
}, {
  // Disable strict mode for availableQuantity to allow it to be set dynamically
  strict: true,
});

// Pre-save hook to ensure availableQuantity is always set
equipmentSchema.pre('save', function (next) {
  // Set availableQuantity for new documents if not already set
  if (this.isNew && (this.availableQuantity === undefined || this.availableQuantity === null || isNaN(this.availableQuantity))) {
    this.availableQuantity = this.quantity || 0;
  }
  // Ensure it's always a number
  if (this.availableQuantity !== undefined && this.availableQuantity !== null) {
    this.availableQuantity = Number(this.availableQuantity);
  }
  this.updatedAt = Date.now();
  next();
});

// Pre-validate hook to set availableQuantity before validation
equipmentSchema.pre('validate', function (next) {
  if (this.isNew && (this.availableQuantity === undefined || this.availableQuantity === null || isNaN(this.availableQuantity))) {
    this.availableQuantity = this.quantity || 0;
  }
  next();
});

// Delete the model if it exists to force recompilation
if (mongoose.models.Equipment) {
  delete mongoose.models.Equipment;
}

module.exports = mongoose.model('Equipment', equipmentSchema);
