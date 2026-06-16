const express = require('express');
const router = express.Router();
const {
  getEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee
} = require('../controllers/employeeController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const upload = require('../middleware/uploadMiddleware');
const { validateEmployee } = require('../middleware/validationMiddleware');

// Get all employees & Get by ID (accessible by both Admin & Employee roles)
router.get('/', protect, getEmployees);
router.get('/:id', protect, getEmployeeById);

// Admin-only endpoints for mutation (Creating, Updating, Deleting employees)
// Note: Multer upload middleware MUST run before validationMiddleware so body fields are parsed
router.post('/', protect, authorize('admin'), upload.single('profileImage'), validateEmployee, createEmployee);
router.put('/:id', protect, authorize('admin'), upload.single('profileImage'), validateEmployee, updateEmployee);
router.delete('/:id', protect, authorize('admin'), deleteEmployee);

module.exports = router;
