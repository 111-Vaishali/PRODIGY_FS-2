const Employee = require('../models/Employee');

// @desc    Get dashboard metrics
// @route   GET /api/dashboard/stats
// @access  Private (Admin & Employee)
const getDashboardStats = async (req, res) => {
  try {
    // 1. Total Employees count
    const totalEmployees = await Employee.countDocuments({});

    // 2. Total Departments count (distinct departments)
    const departments = await Employee.distinct('department');
    const totalDepartments = departments.length;

    // 3. Average Salary calculation using aggregation pipeline
    const salaryStats = await Employee.aggregate([
      {
        $group: {
          _id: null,
          avgSalary: { $avg: '$salary' }
        }
      }
    ]);
    const averageSalary = salaryStats.length > 0 ? Math.round(salaryStats[0].avgSalary) : 0;

    // 4. Recent Joiners (fetch top 5 newest based on joining date)
    const recentJoiners = await Employee.find({})
      .sort({ joiningDate: -1 })
      .limit(5)
      .select('employeeId name department joiningDate profileImage email');

    res.json({
      totalEmployees,
      totalDepartments,
      averageSalary,
      recentJoiners
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({ message: 'Server error generating dashboard statistics' });
  }
};

module.exports = {
  getDashboardStats
};
