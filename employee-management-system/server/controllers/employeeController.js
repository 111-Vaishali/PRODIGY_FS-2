const Employee = require('../models/Employee');
const User = require('../models/User');
const fs = require('fs');
const path = require('path');

// Helper to delete local profile images when records are updated/deleted
const deleteProfileImage = (imagePath) => {
  if (!imagePath) return;
  // If the path starts with a slash, strip it to resolve correctly relative to root
  const relativePath = imagePath.startsWith('/') ? imagePath.substring(1) : imagePath;
  const fullPath = path.join(__dirname, '..', relativePath);
  
  if (fs.existsSync(fullPath)) {
    fs.unlink(fullPath, (err) => {
      if (err) {
        console.error(`Failed to delete profile image at ${fullPath}:`, err);
      } else {
        console.log(`Successfully deleted old profile image: ${fullPath}`);
      }
    });
  }
};

// @desc    Get all employees (with search filter)
// @route   GET /api/employees
// @access  Private (Admin & Employee)
const getEmployees = async (req, res) => {
  try {
    const { search } = req.query;
    let query = {};

    if (search) {
      const searchRegex = new RegExp(search, 'i');
      query = {
        $or: [
          { name: searchRegex },
          { department: searchRegex },
          { email: searchRegex }
        ]
      };
    }

    const employees = await Employee.find(query)
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    res.json(employees);
  } catch (error) {
    console.error('Error fetching employees:', error);
    res.status(500).json({ message: 'Server error fetching employees' });
  }
};

// @desc    Get employee by ID
// @route   GET /api/employees/:id
// @access  Private (Admin & Employee)
const getEmployeeById = async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id).populate('createdBy', 'name email');
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }
    res.json(employee);
  } catch (error) {
    console.error('Error fetching employee:', error);
    res.status(500).json({ message: 'Server error fetching employee details' });
  }
};

// @desc    Create new employee
// @route   POST /api/employees
// @access  Private (Admin only)
const createEmployee = async (req, res) => {
  try {
    const { employeeId, name, email, phone, department, salary, joiningDate } = req.body;

    // Check if email already exists in employees
    const emailExists = await Employee.findOne({ email });
    if (emailExists) {
      // If image uploaded, clean it up since the request failed
      if (req.file) {
        deleteProfileImage(`/uploads/${req.file.filename}`);
      }
      return res.status(400).json({ message: 'An employee with this email already exists' });
    }

    // Check if employeeId already exists (if manual ID was sent, though mostly auto-generated)
    if (employeeId) {
      const idExists = await Employee.findOne({ employeeId });
      if (idExists) {
        if (req.file) {
          deleteProfileImage(`/uploads/${req.file.filename}`);
        }
        return res.status(400).json({ message: 'Employee ID already exists' });
      }
    }

    // Capture profile image path if uploaded
    let profileImage = '';
    if (req.file) {
      profileImage = `/uploads/${req.file.filename}`;
    }

    const employee = new Employee({
      employeeId,
      name,
      email: email.toLowerCase(),
      phone,
      department,
      salary,
      joiningDate,
      profileImage,
      createdBy: req.user._id
    });

    const createdEmployee = await employee.save();

    // Auto-create corresponding User login account if none exists
    const userExists = await User.findOne({ email: email.toLowerCase() });
    if (!userExists) {
      await User.create({
        name,
        email: email.toLowerCase(),
        password: 'Password123', // Sensible default password
        role: department.toLowerCase() === 'management' || department.toLowerCase() === 'admin' ? 'admin' : 'employee'
      });
    }

    res.status(201).json(createdEmployee);
  } catch (error) {
    console.error('Error creating employee:', error);
    // Cleanup image on error
    if (req.file) {
      deleteProfileImage(`/uploads/${req.file.filename}`);
    }
    res.status(500).json({ message: error.message || 'Server error creating employee' });
  }
};

// @desc    Update employee details
// @route   PUT /api/employees/:id
// @access  Private (Admin only)
const updateEmployee = async (req, res) => {
  try {
    const { name, email, phone, department, salary, joiningDate } = req.body;
    const employee = await Employee.findById(req.params.id);

    if (!employee) {
      if (req.file) {
        deleteProfileImage(`/uploads/${req.file.filename}`);
      }
      return res.status(404).json({ message: 'Employee not found' });
    }

    const oldEmail = employee.email.toLowerCase();

    // Check email uniqueness if email is changed
    if (email && email.toLowerCase() !== employee.email) {
      const emailExists = await Employee.findOne({ email: email.toLowerCase() });
      if (emailExists) {
        if (req.file) {
          deleteProfileImage(`/uploads/${req.file.filename}`);
        }
        return res.status(400).json({ message: 'An employee with this email already exists' });
      }

      // Check User uniqueness as well
      const userExists = await User.findOne({ email: email.toLowerCase() });
      if (userExists) {
        if (req.file) {
          deleteProfileImage(`/uploads/${req.file.filename}`);
        }
        return res.status(400).json({ message: 'A user account with this email already exists' });
      }
    }

    // Handle profile image update
    let updatedProfileImage = employee.profileImage;
    if (req.file) {
      // Delete old image if it exists
      if (employee.profileImage) {
        deleteProfileImage(employee.profileImage);
      }
      updatedProfileImage = `/uploads/${req.file.filename}`;
    }

    employee.name = name || employee.name;
    employee.email = email ? email.toLowerCase() : employee.email;
    employee.phone = phone || employee.phone;
    employee.department = department || employee.department;
    employee.salary = salary || employee.salary;
    employee.joiningDate = joiningDate || employee.joiningDate;
    employee.profileImage = updatedProfileImage;

    const updatedEmployee = await employee.save();

    // Sync updates to corresponding User account
    await User.findOneAndUpdate(
      { email: oldEmail },
      {
        name: employee.name,
        email: employee.email,
        role: employee.department.toLowerCase() === 'management' || employee.department.toLowerCase() === 'admin' ? 'admin' : 'employee'
      }
    );

    res.json(updatedEmployee);
  } catch (error) {
    console.error('Error updating employee:', error);
    if (req.file) {
      deleteProfileImage(`/uploads/${req.file.filename}`);
    }
    res.status(500).json({ message: 'Server error updating employee' });
  }
};

// @desc    Delete employee
// @route   DELETE /api/employees/:id
// @access  Private (Admin only)
const deleteEmployee = async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id);

    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    // Prevent admin from deleting their own account
    if (employee.email && employee.email.toLowerCase() === req.user.email.toLowerCase()) {
      return res.status(400).json({ message: 'You cannot delete your own profile/account' });
    }

    // Clean up profile image from local uploads directory
    if (employee.profileImage) {
      deleteProfileImage(employee.profileImage);
    }

    // Delete corresponding User account
    if (employee.email) {
      await User.deleteOne({ email: employee.email.toLowerCase() });
    }

    await Employee.deleteOne({ _id: req.params.id });
    res.json({ message: 'Employee removed successfully' });
  } catch (error) {
    console.error('Error deleting employee:', error);
    res.status(500).json({ message: 'Server error deleting employee' });
  }
};

module.exports = {
  getEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee
};
