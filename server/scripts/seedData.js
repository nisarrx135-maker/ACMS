import dotenv from 'dotenv';
import connectDB from '../config/database.js';
import User from '../models/User.js';
import Department from '../models/Department.js';
import Course from '../models/Course.js';
import ComplianceRule from '../models/ComplianceRule.js';

dotenv.config();

connectDB();

const seedData = async () => {
  try {
    // Clear existing data
    await User.deleteMany();
    await Department.deleteMany();
    await Course.deleteMany();
    await ComplianceRule.deleteMany();

    console.log('Existing data cleared');

    // Create Admin
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@college.edu',
      password: 'admin123',
      role: 'admin',
      phone: '1234567890'
    });

    console.log('Admin created');

    // Create Departments
    const csDept = await Department.create({
      name: 'Computer Science',
      code: 'CS',
      description: 'Department of Computer Science and Engineering'
    });

    const eceDept = await Department.create({
      name: 'Electronics',
      code: 'ECE',
      description: 'Department of Electronics and Communication Engineering'
    });

    console.log('Departments created');

    // Create HOD
    const csHOD = await User.create({
      name: 'Dr. John Doe',
      email: 'hod.cs@college.edu',
      password: 'hod123',
      role: 'hod',
      department: csDept._id,
      employeeId: 'HOD001',
      phone: '9876543210'
    });

    // Update department with HOD
    csDept.hod = csHOD._id;
    await csDept.save();

    console.log('HOD created');

    // Create Faculty
    const faculty1 = await User.create({
      name: 'Prof. Jane Smith',
      email: 'faculty1@college.edu',
      password: 'faculty123',
      role: 'faculty',
      department: csDept._id,
      employeeId: 'FAC001',
      phone: '9876543211'
    });

    const faculty2 = await User.create({
      name: 'Prof. Mike Johnson',
      email: 'faculty2@college.edu',
      password: 'faculty123',
      role: 'faculty',
      department: csDept._id,
      employeeId: 'FAC002',
      phone: '9876543212'
    });

    console.log('Faculty created');

    // Create Students
    const students = [];
    for (let i = 1; i <= 10; i++) {
      const student = await User.create({
        name: `Student ${i}`,
        email: `student${i}@college.edu`,
        password: 'student123',
        role: 'student',
        department: csDept._id,
        studentId: `STU${String(i).padStart(3, '0')}`,
        semester: 3,
        phone: `987654${String(i).padStart(4, '0')}`
      });
      students.push(student);
    }

    console.log('Students created');

    // Create Courses
    const course1 = await Course.create({
      name: 'Data Structures',
      code: 'CS301',
      department: csDept._id,
      semester: 3,
      credits: 4,
      faculty: faculty1._id,
      academicYear: '2025-2026'
    });

    const course2 = await Course.create({
      name: 'Database Management',
      code: 'CS302',
      department: csDept._id,
      semester: 3,
      credits: 3,
      faculty: faculty2._id,
      academicYear: '2025-2026'
    });

    console.log('Courses created');

    // Create Compliance Rules
    await ComplianceRule.create([
      {
        name: 'Weekly Attendance Upload',
        type: 'attendance',
        description: 'Faculty must upload attendance at least once per week',
        frequency: 'weekly',
        deadline: 'Every Friday 5 PM',
        createdBy: admin._id
      },
      {
        name: 'Internal Marks Submission',
        type: 'marks',
        description: 'Internal marks must be submitted within 7 days of exam',
        frequency: 'custom',
        deadline: '7 days after exam',
        createdBy: admin._id
      },
      {
        name: 'Syllabus Progress Update',
        type: 'syllabus',
        description: 'Syllabus completion must be updated weekly',
        frequency: 'weekly',
        deadline: 'Every Sunday',
        threshold: 90,
        createdBy: admin._id
      },
      {
        name: 'Monthly Academic Report',
        type: 'report',
        description: 'Faculty must submit monthly academic reports',
        frequency: 'monthly',
        deadline: 'Last day of month',
        createdBy: admin._id
      }
    ]);

    console.log('Compliance rules created');

    console.log('Database seeded successfully!');
    console.log('\nLogin Credentials:');
    console.log('Admin: admin@college.edu / admin123');
    console.log('HOD: hod.cs@college.edu / hod123');
    console.log('Faculty: faculty1@college.edu / faculty123');
    console.log('Student: student1@college.edu / student123');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedData();
