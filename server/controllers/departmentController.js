import Department from '../models/Department.js';
import User from '../models/User.js';

const defaultDepartments = [
  {
    name: 'Computer Science',
    code: 'CS',
    description: 'Department of Computer Science and Engineering'
  },
  {
    name: 'Electronics',
    code: 'ECE',
    description: 'Department of Electronics and Communication Engineering'
  },
  {
    name: 'Mechanical Engineering',
    code: 'ME',
    description: 'Department of Mechanical Engineering'
  }
];

// @desc    Get all departments
// @route   GET /api/departments
// @access  Private
export const getDepartments = async (req, res) => {
  try {
    let departments = await Department.find().populate('hod', 'name email employeeId');

    // Keep registration usable on new deployments with an empty database.
    if (departments.length === 0 && process.env.AUTO_SEED_DEPARTMENTS !== 'false') {
      try {
        await Department.insertMany(defaultDepartments, { ordered: false });
      } catch (seedError) {
        // Ignore duplicates in case multiple requests try to seed at once.
        if (seedError.code !== 11000) {
          throw seedError;
        }
      }
      departments = await Department.find().populate('hod', 'name email employeeId');
    }

    res.json(departments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single department
// @route   GET /api/departments/:id
// @access  Private
export const getDepartment = async (req, res) => {
  try {
    const department = await Department.findById(req.params.id).populate('hod', 'name email employeeId');
    
    if (!department) {
      return res.status(404).json({ message: 'Department not found' });
    }

    res.json(department);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create department
// @route   POST /api/departments
// @access  Private/Admin
export const createDepartment = async (req, res) => {
  try {
    const { name, code, hod, description } = req.body;

    const departmentExists = await Department.findOne({ $or: [{ code }, { name }] });

    if (departmentExists) {
      return res.status(400).json({ message: 'Department with this name or code already exists' });
    }

    const department = await Department.create({
      name,
      code,
      hod,
      description
    });

    res.status(201).json(department);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update department
// @route   PUT /api/departments/:id
// @access  Private/Admin
export const updateDepartment = async (req, res) => {
  try {
    const department = await Department.findById(req.params.id);

    if (!department) {
      return res.status(404).json({ message: 'Department not found' });
    }

    const updatedDepartment = await Department.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('hod', 'name email employeeId');

    res.json(updatedDepartment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete department
// @route   DELETE /api/departments/:id
// @access  Private/Admin
export const deleteDepartment = async (req, res) => {
  try {
    const department = await Department.findById(req.params.id);

    if (!department) {
      return res.status(404).json({ message: 'Department not found' });
    }

    await department.deleteOne();
    res.json({ message: 'Department removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
