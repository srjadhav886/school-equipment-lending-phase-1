import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { PrivateRoute } from './utils/PrivateRoute';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import Navbar from './components/Navbar.jsx';
import Dashboard from './components/Dashboard.jsx';
import Landing from './components/Landing.jsx';
import Login from './components/Login.jsx';
import Register from './components/Register.jsx';
import EquipmentList from './components/EquipmentList.jsx';
import EquipmentDetail from './components/EquipmentDetail.jsx';
import RequestsList from './components/RequestsList.jsx';
import AdminEquipment from './components/AdminEquipment.jsx';

import './App.css';

const AppContent = () => {
  const location = useLocation();
  const { user } = useContext(AuthContext);
  const hideNavbar = ['/login', '/register', '/'].includes(location.pathname);

  return (
    <div className="App">
      {!hideNavbar && <Navbar />}
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/dashboard"
          element={
            <PrivateRoute>
              <Dashboard />
            </PrivateRoute>
          }
        />
        <Route path="/equipment" element={<EquipmentList />} />
        <Route path="/equipment/:id" element={<EquipmentDetail />} />
        <Route
          path="/requests"
          element={
            <PrivateRoute>
              <RequestsList />
            </PrivateRoute>
          }
        />
        <Route
          path="/admin/equipment"
          element={
            <PrivateRoute requiredRole="admin">
              <AdminEquipment />
            </PrivateRoute>
          }
        />
        <Route
          path="/admin/requests"
          element={
            <PrivateRoute requiredRole={['staff', 'admin']}>
              <RequestsList />
            </PrivateRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
}

export default App;
