# Leave Management System - Frontend

A React.js frontend for the Leave Management System with Bootstrap styling and role-based access control.

## Features

- **Role-based Authentication**: Admin, Manager, and Employee roles
- **Admin Features**:
  - Create and manage users (employees, managers, admins)
  - Add and manage holidays
  - View all leave requests
  - Reset leave balances
- **Manager Features**:
  - Approve/reject leave requests from employees
  - View leave logs and employee details
  - Manage assigned employees
- **Employee Features**:
  - Apply for leave (Sick, Casual, Earned)
  - View leave history and status
  - Withdraw leave requests
  - Check remaining leave balance
- **Shared Features**:
  - View upcoming holidays
  - Dashboard with role-specific statistics

## Tech Stack

- React 18
- React Router DOM
- Axios for API calls
- Bootstrap 5 for styling
- React Bootstrap components

## Setup Instructions

1. **Install Dependencies**:
   ```bash
   cd frontend
   npm install
   ```

2. **Start Development Server**:
   ```bash
   npm start
   ```

3. **Build for Production**:
   ```bash
   npm run build
   ```

## API Configuration

The frontend is configured to connect to the backend at `http://localhost:8080`. 
Make sure your Spring Boot backend is running on this port.

## Project Structure

```
frontend/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── Login.js
│   │   ├── NavigationBar.js
│   │   ├── Dashboard.js
│   │   ├── UserManagement.js
│   │   ├── LeaveApplication.js
│   │   ├── MyLeaves.js
│   │   ├── LeaveRequests.js
│   │   └── HolidayManagement.js
│   ├── context/
│   │   └── AuthContext.js
│   ├── services/
│   │   └── api.js
│   ├── App.js
│   ├── index.js
│   └── index.css
└── package.json
```

## Usage

1. Start both backend and frontend servers
2. Navigate to `http://localhost:3000`
3. Login with your credentials
4. Access role-specific features based on your user role

## Default Users

You can create users through the admin panel or directly in the database:

- **Admin**: Can create all types of users and manage the system
- **Manager**: Can approve/reject leave requests from assigned employees
- **Employee**: Can apply for leave and view their leave history

## Features Implemented

✅ Role-based authentication and authorization  
✅ User management (Admin only)  
✅ Leave application and management  
✅ Holiday management  
✅ Responsive Bootstrap UI  
✅ Real-time leave balance tracking  
✅ Leave approval/rejection workflow  
✅ Leave withdrawal functionality  
✅ Dashboard with role-specific statistics  
✅ Protected routes based on user roles  
✅ Error handling and user feedback  
✅ Modern and intuitive user interface 