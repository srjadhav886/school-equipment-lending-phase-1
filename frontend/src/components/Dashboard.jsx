import React, { useState, useEffect, useContext } from 'react';
import { equipmentService } from '../services/equipmentService';
import { requestService } from '../services/requestService';
import { AuthContext } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import './Dashboard.css';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [equipment, setEquipment] = useState([]);
  const [requests, setRequests] = useState([]);
  const [stats, setStats] = useState({
    totalEquipment: 0,
    availableEquipment: 0,
    totalRequests: 0,
    pendingRequests: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [equipmentData, requestsData] = await Promise.all([
        equipmentService.getAll(),
        user ? requestService.getAll() : Promise.resolve([]),
      ]);

      setEquipment(equipmentData);
      setRequests(requestsData);

      // Calculate stats
      const totalEquipment = equipmentData.length;
      const availableEquipment = equipmentData.filter(
        (item) => item.availableQuantity > 0
      ).length;
      const totalRequests = requestsData.length;
      const pendingRequests = requestsData.filter(
        (req) => req.status === 'pending'
      ).length;

      setStats({
        totalEquipment,
        availableEquipment,
        totalRequests,
        pendingRequests,
      });
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="container">Loading...</div>;
  }

  return (
    <div className="container">
      <h1>Dashboard</h1>
      {user && (
        <div className="welcome-message">
          <h2>Welcome, {user.name}!</h2>
          <p>Role: {user.role.charAt(0).toUpperCase() + user.role.slice(1)}</p>
        </div>
      )}

      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Equipment</h3>
          <p className="stat-number">{stats.totalEquipment}</p>
        </div>
        <div className="stat-card">
          <h3>Available Equipment</h3>
          <p className="stat-number">{stats.availableEquipment}</p>
        </div>
        {user && (
          <>
            <div className="stat-card">
              <h3>My Requests</h3>
              <p className="stat-number">{stats.totalRequests}</p>
            </div>
            {(user.role === 'staff' || user.role === 'admin') && (
              <div className="stat-card">
                <h3>Pending Requests</h3>
                <p className="stat-number">{stats.pendingRequests}</p>
              </div>
            )}
          </>
        )}
      </div>

      <div className="quick-actions">
        <Link to="/equipment" className="btn btn-primary">
          Browse Equipment
        </Link>
        {user && (
          <Link to="/requests" className="btn btn-secondary">
            {user.role === 'student' ? 'View My Requests' : 'View All Requests'}
          </Link>
        )}
        {user?.role === 'admin' && (
          <Link to="/admin/equipment" className="btn btn-success">
            Manage Equipment
          </Link>
        )}
      </div>

      <div className="recent-equipment">
        <h2>Recent Equipment</h2>
        <div className="equipment-grid">
          {equipment.slice(0, 6).map((item) => (
            <div key={item._id} className="equipment-card">
              <h3>{item.name}</h3>
              <span className="category">{item.category}</span>
              <p>Quantity: {item.quantity}</p>
              <p className={`status ${item.availableQuantity > 0 ? 'status-available' : 'status-unavailable'}`}>
                {item.availableQuantity > 0
                  ? `Available: ${item.availableQuantity}`
                  : 'Unavailable'}
              </p>
              <Link to={`/equipment/${item._id}`} className="btn btn-primary">
                View Details
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
