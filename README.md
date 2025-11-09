# Equipment Lending System

A full-stack web application for managing equipment lending in educational institutions. This system allows students to request equipment, staff and admins to approve requests, and admins to manage equipment inventory.

## Features

- **Role-Based Access Control**
  - **Students**: Can request equipment and view their own requests
  - **Staff**: Can approve/reject requests, issue and return equipment
  - **Admin**: Full access including equipment management

- **Equipment Management**
  - Browse available equipment
  - View equipment details
  - Track available quantities
  - Admin can add, edit, and delete equipment

- **Request Management**
  - Create equipment requests with dates and reasons
  - Track request status (pending, approved, rejected, issued, returned)
  - Staff/Admin can approve, reject, issue, and mark equipment as returned

- **User Authentication**
  - User registration and login
  - JWT-based authentication
  - Protected routes based on user roles

## Tech Stack

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT for authentication
- bcryptjs for password hashing

### Frontend
- React
- Vite
- React Router
- Axios
- React Toastify

## Project Structure

```
Equipment lending/
├── backend/
│   ├── config/
│   │   └── database.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── equipmentController.js
│   │   └── requestController.js
│   ├── middleware/
│   │   └── auth.js
│   ├── models/
│   │   ├── Equipment.js
│   │   ├── Request.js
│   │   └── User.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── equipmentRoutes.js
│   │   └── requestRoutes.js
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── services/
│   │   └── utils/
│   └── vite.config.js
└── README.md
```

## Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or cloud instance)
- Git

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the backend directory:
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key_change_in_production
NODE_ENV=development
```

4. Start the backend server:
```bash
npm start
```

The backend server will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:3000`

## Usage

1. **Register a new account** - Choose your role (Student, Staff, or Admin)
2. **Login** - Use your credentials to access the system
3. **Browse Equipment** - View available equipment
4. **Request Equipment** - Students can request equipment with dates and reasons
5. **Manage Requests** - Staff/Admin can approve, reject, issue, and return equipment
6. **Manage Equipment** - Admin can add, edit, and delete equipment

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (Protected)

### Equipment
- `GET /api/equipment` - Get all equipment (Public)
- `GET /api/equipment/:id` - Get equipment by ID (Public)
- `POST /api/equipment` - Create equipment (Admin only)
- `PUT /api/equipment/:id` - Update equipment (Admin only)
- `DELETE /api/equipment/:id` - Delete equipment (Admin only)

### Requests
- `GET /api/requests` - Get requests (Students see own, Staff/Admin see all)
- `GET /api/requests/:id` - Get request by ID (Protected)
- `POST /api/requests` - Create request (Authenticated users)
- `PUT /api/requests/:id` - Update request status (Staff/Admin for approval, Students for cancellation)
- `DELETE /api/requests/:id` - Delete request (Protected)

## Role Permissions

### Student
- ✅ Request equipment
- ✅ View own requests
- ✅ Cancel own pending requests
- ❌ Approve/reject requests
- ❌ Manage equipment

### Staff
- ✅ Request equipment
- ✅ View all requests
- ✅ Approve/reject requests
- ✅ Issue and return equipment
- ❌ Manage equipment

### Admin
- ✅ Request equipment
- ✅ View all requests
- ✅ Approve/reject requests
- ✅ Issue and return equipment
- ✅ Add/edit/delete equipment

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Commit your changes
5. Push to the branch
6. Create a Pull Request

## License

This project is for educational purposes.

## Author

Sachin Jadhav

