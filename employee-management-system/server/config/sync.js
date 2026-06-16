const User = require('../models/User');
const Employee = require('../models/Employee');

const syncUsersAndEmployees = async () => {
  try {
    console.log('Sync: Starting database synchronization...');
    
    // 1. Reconcile Users -> Employees
    const users = await User.find({});
    console.log(`Sync: Found ${users.length} total users in User collection.`);
    
    let createdEmployeeCount = 0;
    for (const user of users) {
      const emailLower = user.email.toLowerCase();
      const employeeExists = await Employee.findOne({ email: emailLower });
      
      if (!employeeExists) {
        // Create matching employee record for this registered user
        await Employee.create({
          name: user.name,
          email: emailLower,
          phone: '',
          department: user.role === 'admin' ? 'Management' : 'General',
          salary: user.role === 'admin' ? 100000 : 50000,
          joiningDate: user.createdAt || new Date(),
          createdBy: user._id
        });
        createdEmployeeCount++;
      }
    }
    
    if (createdEmployeeCount > 0) {
      console.log(`Sync: Created ${createdEmployeeCount} missing Employee records for existing Users.`);
    } else {
      console.log('Sync: All Users have corresponding Employee records.');
    }

    // 2. Reconcile Employees -> Users
    const employees = await Employee.find({});
    console.log(`Sync: Found ${employees.length} total employees in Employee collection.`);
    
    let createdUserCount = 0;
    for (const emp of employees) {
      const emailLower = emp.email.toLowerCase();
      const userExists = await User.findOne({ email: emailLower });
      
      if (!userExists) {
        // If employee has a creator, use it; otherwise find any admin or default to system admin
        let creatorId = emp.createdBy;
        if (!creatorId) {
          const firstAdmin = await User.findOne({ role: 'admin' });
          creatorId = firstAdmin ? firstAdmin._id : null;
        }

        // Create a matching User login account for this employee record
        const newUser = await User.create({
          name: emp.name,
          email: emailLower,
          password: 'Password123', // Sensible default password
          role: emp.department.toLowerCase() === 'management' || emp.department.toLowerCase() === 'admin' ? 'admin' : 'employee'
        });
        
        // Link the employee's createdBy to the new user if it was missing
        if (!emp.createdBy && newUser) {
          emp.createdBy = newUser._id;
          await emp.save();
        }
        
        createdUserCount++;
      }
    }
    
    if (createdUserCount > 0) {
      console.log(`Sync: Created ${createdUserCount} missing User login accounts for existing Employees.`);
    } else {
      console.log('Sync: All Employees have corresponding User login accounts.');
    }
    
    console.log('Sync: Database synchronization complete.');
  } catch (error) {
    console.error('Sync Error during database reconciliation:', error);
  }
};

module.exports = syncUsersAndEmployees;
