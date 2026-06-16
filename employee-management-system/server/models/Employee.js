const mongoose = require('mongoose');

const EmployeeSchema = new mongoose.Schema({
  employeeId: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true
  },
  phone: {
    type: String,
    default: '',
    trim: true
  },
  department: {
    type: String,
    default: 'General',
    trim: true
  },
  salary: {
    type: Number,
    default: 0,
    min: [0, 'Salary must be a positive number']
  },
  joiningDate: {
    type: Date,
    default: Date.now
  },
  profileImage: {
    type: String,
    default: ''
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Auto-generate employeeId if not provided before validation
EmployeeSchema.pre('validate', async function(next) {
  if (!this.employeeId) {
    const uniqueNum = Math.floor(10000 + Math.random() * 90000); // 5-digit random number
    this.employeeId = `EMP-${uniqueNum}`;
  }
  next();
});

module.exports = mongoose.model('Employee', EmployeeSchema);
