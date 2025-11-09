import React, { useState, useEffect } from 'react';
import { equipmentService } from '../services/equipmentService';
import { Link } from 'react-router-dom';
import './EquipmentList.css';

const EquipmentList = () => {
  const [equipment, setEquipment] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    category: '',
    availability: '',
    search: '',
  });

  useEffect(() => {
    loadEquipment();
  }, [filters]);

  const loadEquipment = async () => {
    try {
      setLoading(true);
      const data = await equipmentService.getAll(filters);
      setEquipment(data);
    } catch (error) {
      console.error('Error loading equipment:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value,
    });
  };

  const categories = ['sports', 'lab', 'camera', 'musical', 'project', 'other'];

  if (loading) {
    return <div className="container">Loading...</div>;
  }

  return (
    <div className="container">
      <h1>Equipment Listing</h1>

      <div className="filter-bar">
        <input
          type="text"
          name="search"
          placeholder="Search equipment..."
          value={filters.search}
          onChange={handleFilterChange}
          className="search-input"
        />
        <select
          name="category"
          value={filters.category}
          onChange={handleFilterChange}
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat.charAt(0).toUpperCase() + cat.slice(1)}
            </option>
          ))}
        </select>
        <select
          name="availability"
          value={filters.availability}
          onChange={handleFilterChange}
        >
          <option value="">All Availability</option>
          <option value="available">Available</option>
          <option value="unavailable">Unavailable</option>
        </select>
      </div>

      <div className="equipment-grid">
        {equipment.length === 0 ? (
          <p>No equipment found.</p>
        ) : (
          equipment.map((item) => (
            <div key={item._id} className="equipment-card">
              <h3>{item.name}</h3>
              <span className="category">{item.category}</span>
              <p className="description">{item.description || 'No description'}</p>
              <div className="equipment-details">
                <p>
                  <strong>Condition:</strong> {item.condition}
                </p>
                <p>
                  <strong>Total Quantity:</strong> {item.quantity}
                </p>
                <p>
                  <strong>Available:</strong>{' '}
                  <span
                    className={
                      item.availableQuantity > 0
                        ? 'status-available'
                        : 'status-unavailable'
                    }
                  >
                    {item.availableQuantity}
                  </span>
                </p>
              </div>
              <Link
                to={`/equipment/${item._id}`}
                className="btn btn-primary"
              >
                View Details
              </Link>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default EquipmentList;
