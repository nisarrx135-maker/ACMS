# Quick Start Guide - ACMS

## Step-by-Step Installation

### 1. Install MongoDB (if not already installed)

**Windows:**
- Download MongoDB Community Server from https://www.mongodb.com/try/download/community
- Install and start MongoDB service

**Using MongoDB Compass (Recommended for Windows):**
- Download MongoDB Compass from https://www.mongodb.com/try/download/compass
- Connect to: `mongodb://localhost:27017`

### 2. Setup Backend

Open PowerShell or Command Prompt in the ACMS folder:

```powershell
# Navigate to server directory
cd server

# Install dependencies
npm install

# Copy environment file
Copy-Item .env.example .env

# Seed database with sample data
npm run seed

# Start the development server
npm run dev
```

The backend will start on `http://localhost:5000`

### 3. Setup Frontend

Open a NEW PowerShell or Command Prompt window:

```powershell
# Navigate to client directory
cd client

# Install dependencies
npm install

# Copy environment file
Copy-Item .env.example .env

# Start the development server
npm run dev
```

The frontend will start on `http://localhost:5173`

### 4. Access the Application

Open your browser and navigate to: `http://localhost:5173`

## Default Login Credentials

Use these credentials to test different roles:

| Role    | Email                   | Password   |
|---------|------------------------|------------|
| Admin   | admin@college.edu      | admin123   |
| HOD     | hod.cs@college.edu     | hod123     |
| Faculty | faculty1@college.edu   | faculty123 |
| Student | student1@college.edu   | student123 |

## Troubleshooting

### Backend won't start
- Ensure MongoDB is running
- Check if port 5000 is not in use
- Verify .env file exists in server directory

### Frontend won't start
- Check if port 5173 is not in use
- Ensure .env file exists in client directory
- Try deleting node_modules and running `npm install` again

### Database connection error
- Verify MongoDB is running
- Check MONGODB_URI in server/.env file
- Default should be: `mongodb://localhost:27017/acms`

### API calls failing
- Ensure backend server is running
- Check VITE_API_URL in client/.env file
- Should be: `http://localhost:5000/api`

## Next Steps

1. **Explore Features**: Login with different roles to see various dashboards
2. **Test Compliance**: 
   - As Faculty: Upload attendance and marks
   - As Admin: View compliance statistics
   - As HOD: Monitor department compliance
3. **Customize**: Modify compliance rules in Admin dashboard

## Running in Production

### Backend
```powershell
cd server
npm start
```

### Frontend
```powershell
cd client
npm run build
# Serve the dist folder using a static file server
```

## Automated Compliance Checks

The system automatically runs compliance checks:
- **Weekly**: Every Monday at 8:00 AM
- **Daily**: Every day at 6:00 PM

These checks will:
- Verify attendance uploads
- Check marks submission deadlines
- Monitor syllabus progress
- Track report submissions
- Send notifications for violations

## Support

If you encounter any issues:
1. Check the console for error messages
2. Verify all environment variables are set correctly
3. Ensure MongoDB is running
4. Check that both frontend and backend servers are active

Happy Testing! 🎓
