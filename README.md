# Academic Compliance Monitoring System (ACMS)

A comprehensive full-stack web application built with the MERN stack for monitoring and managing academic compliance in educational institutions.

## Features

### Role-Based Dashboards

#### Admin Dashboard
- Manage departments, faculty, and courses
- Define and configure compliance rules
- Set deadlines for submissions
- View overall institutional compliance reports
- Monitor system-wide analytics

#### Faculty Dashboard
- Upload student attendance records
- Submit internal marks and assessments
- Update syllabus completion percentage
- Submit academic reports
- View personal compliance status

#### HOD Dashboard
- Monitor department-level compliance
- View faculty-wise compliance status
- Send automated reminders
- Track department performance metrics

#### Student Dashboard
- View attendance records and percentages
- Check internal marks and grades
- Raise academic complaints
- Track academic progress

### Automated Compliance Engine

The system includes an intelligent compliance checking engine that monitors:
- **Weekly Attendance**: Ensures attendance is uploaded regularly
- **Marks Submission**: Tracks deadline compliance for internal assessments
- **Syllabus Completion**: Monitors teaching progress against schedule
- **Report Submission**: Ensures timely submission of academic reports

### Violation Management
- Automatic detection of compliance violations
- Real-time notification alerts
- Status tracking (Compliant/Partial/Non-Compliant)
- Violation history and analytics

## Technology Stack

### Backend
- **Node.js** with Express.js
- **MongoDB** with Mongoose ODM
- **JWT** for authentication
- **bcryptjs** for password hashing
- **node-cron** for automated compliance checks

### Frontend
- **React** 19 with Hooks
- **React Router** for navigation
- **Axios** for API calls
- **Lucide React** for icons
- **CSS3** for styling

## Project Structure

```
ACMS/
├── server/
│   ├── config/
│   │   └── database.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── departmentController.js
│   │   ├── courseController.js
│   │   ├── userController.js
│   │   ├── attendanceController.js
│   │   ├── marksController.js
│   │   ├── syllabusController.js
│   │   ├── reportController.js
│   │   ├── complaintController.js
│   │   ├── complianceController.js
│   │   ├── complianceRuleController.js
│   │   └── notificationController.js
│   ├── middleware/
│   │   ├── auth.js
│   │   └── error.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Department.js
│   │   ├── Course.js
│   │   ├── Attendance.js
│   │   ├── Marks.js
│   │   ├── SyllabusProgress.js
│   │   ├── AcademicReport.js
│   │   ├── Complaint.js
│   │   ├── ComplianceRule.js
│   │   ├── ComplianceStatus.js
│   │   └── Notification.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── departmentRoutes.js
│   │   ├── courseRoutes.js
│   │   ├── userRoutes.js
│   │   ├── attendanceRoutes.js
│   │   ├── marksRoutes.js
│   │   ├── syllabusRoutes.js
│   │   ├── reportRoutes.js
│   │   ├── complaintRoutes.js
│   │   ├── complianceRoutes.js
│   │   └── notificationRoutes.js
│   ├── scripts/
│   │   └── seedData.js
│   ├── utils/
│   │   ├── generateToken.js
│   │   └── complianceCron.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
└── client/
    ├── public/
    ├── src/
    │   ├── components/
    │   │   ├── Layout.jsx
    │   │   └── ProtectedRoute.jsx
    │   ├── context/
    │   │   └── AuthContext.jsx
    │   ├── pages/
    │   │   ├── admin/
    │   │   │   └── AdminDashboard.jsx
    │   │   ├── faculty/
    │   │   │   └── FacultyDashboard.jsx
    │   │   ├── hod/
    │   │   │   └── HODDashboard.jsx
    │   │   ├── student/
    │   │   │   └── StudentDashboard.jsx
    │   │   └── Login.jsx
    │   ├── services/
    │   │   └── api.js
    │   ├── styles/
    │   │   ├── Auth.css
    │   │   ├── Dashboard.css
    │   │   └── Layout.css
    │   ├── App.css
    │   ├── App.jsx
    │   ├── index.css
    │   └── main.jsx
    ├── .env.example
    ├── index.html
    ├── package.json
    └── vite.config.js
```

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

### Backend Setup

1. Navigate to server directory:
```bash
cd server
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp .env.example .env
```

4. Update `.env` with your configuration:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/acms
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRE=7d
NODE_ENV=development
```

5. Seed the database with sample data:
```bash
npm run seed
```

6. Start the server:
```bash
npm run dev
```

The backend server will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to client directory:
```bash
cd client
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp .env.example .env
```

4. Update `.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

5. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:5173`

## Default Login Credentials

After seeding the database, use these credentials:

- **Admin**: admin@college.edu / admin123
- **HOD**: hod.cs@college.edu / hod123
- **Faculty**: faculty1@college.edu / faculty123
- **Student**: student1@college.edu / student123

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/updatepassword` - Update password

### Departments
- `GET /api/departments` - Get all departments
- `POST /api/departments` - Create department (Admin)
- `GET /api/departments/:id` - Get single department
- `PUT /api/departments/:id` - Update department (Admin)
- `DELETE /api/departments/:id` - Delete department (Admin)

### Courses
- `GET /api/courses` - Get all courses
- `POST /api/courses` - Create course (Admin/HOD)
- `GET /api/courses/:id` - Get single course
- `PUT /api/courses/:id` - Update course (Admin/HOD)
- `DELETE /api/courses/:id` - Delete course (Admin)

### Attendance
- `POST /api/attendance` - Upload attendance (Faculty)
- `GET /api/attendance` - Get attendance records
- `GET /api/attendance/student/:studentId` - Get student attendance
- `PUT /api/attendance/:id` - Update attendance (Faculty)
- `DELETE /api/attendance/:id` - Delete attendance (Faculty/Admin)

### Marks
- `POST /api/marks` - Submit marks (Faculty)
- `GET /api/marks` - Get marks records
- `GET /api/marks/student/:studentId` - Get student marks
- `PUT /api/marks/:id` - Update marks (Faculty)
- `DELETE /api/marks/:id` - Delete marks (Faculty/Admin)

### Compliance
- `POST /api/compliance/check` - Run compliance check
- `GET /api/compliance/status` - Get compliance status
- `GET /api/compliance/department/:id` - Get department compliance (HOD/Admin)
- `GET /api/compliance/statistics` - Get overall statistics (Admin)

## Automated Compliance Checks

The system runs automated compliance checks:
- **Weekly**: Every Monday at 8 AM
- **Daily**: Every day at 6 PM

These checks evaluate:
1. Attendance upload compliance
2. Marks submission deadlines
3. Syllabus completion progress
4. Report submission status

Violations trigger automatic notifications to relevant faculty members.

## Compliance Calculation Logic

**Overall Compliance Percentage** = (Compliant Items / Total Items) × 100

Where items include:
- Attendance (25%)
- Marks (25%)
- Syllabus Progress (25%)
- Reports (25%)

**Status Levels**:
- **Compliant**: 100% compliance
- **Partial**: 1-99% compliance
- **Non-Compliant**: 0% compliance

## Security Features

- Password hashing with bcryptjs
- JWT-based authentication
- Role-based access control (RBAC)
- Protected API routes
- Input validation
- CORS enabled

## Scalability Considerations

- Modular architecture for easy feature addition
- Database indexing for optimal query performance
- Stateless JWT authentication
- RESTful API design
- Reusable React components
- Centralized API service layer

## Future Enhancements

- Email notifications
- SMS alerts
- Advanced analytics with charts
- PDF report generation
- Mobile responsive design improvements
- Multi-language support
- Bulk data import/export
- Integration with existing LMS systems

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

This project is licensed under the ISC License.

## Support

For support or queries, please create an issue in the repository.

---

**Built with ❤️ using the MERN Stack**
