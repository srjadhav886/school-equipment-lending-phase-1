import React, { useState, useEffect } from 'react';
import { equipmentService } from '../services/equipmentService';
import { toast } from 'react-toastify';
import './AdminEquipment.css';

const AdminEquipment = () => {
  const [equipment, setEquipment] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingEquipment, setEditingEquipment] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    category: 'sports',
    condition: 'good',
    quantity: 1,
    description: '',
  });

  useEffect(() => {
    loadEquipment();
  }, []);

  const loadEquipment = async () => {
    try {
      const data = await equipmentService.getAll();
      setEquipment(data);
    } catch (error) {
      console.error('Error loading equipment:', error);
      toast.error('Failed to load equipment');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Ensure quantity is a number
      const submitData = {
        ...formData,
        quantity: Number(formData.quantity) || 0,
      };
      
      if (editingEquipment) {
        await equipmentService.update(editingEquipment._id, submitData);
        toast.success('Equipment updated successfully');
      } else {
        await equipmentService.create(submitData);
        toast.success('Equipment created successfully');
      }
      setShowModal(false);
      setEditingEquipment(null);
      setFormData({
        name: '',
        category: 'sports',
        condition: 'good',
        quantity: 1,
        description: '',
      });
      loadEquipment();
    } catch (error) {
      console.error('Error saving equipment:', error);
      console.error('Error response:', error.response?.data);
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.errors?.availableQuantity ||
                          error.message || 
                          'Failed to save equipment';
      toast.error(errorMessage);
    }
  };

  const handleEdit = (item) => {
    setEditingEquipment(item);
    setFormData({
      name: item.name,
      category: item.category,
      condition: item.condition,
      quantity: item.quantity,
      description: item.description || '',
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this equipment?')) {
      try {
        await equipmentService.delete(id);
        toast.success('Equipment deleted successfully');
        loadEquipment();
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to delete equipment');
      }
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingEquipment(null);
    setFormData({
      name: '',
      category: 'sports',
      condition: 'good',
      quantity: 1,
      description: '',
    });
  };

  if (loading) {
    return <div className="container">Loading...</div>;
  }

  return (
    <div className="container">
      <div className="admin-header">
        <h1>Manage Equipment</h1>
        <button onClick={() => setShowModal(true)} className="btn btn-primary">
          Add New Equipment
        </button>
      </div>

      <table className="table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Category</th>
            <th>Condition</th>
            <th>Total Quantity</th>
            <th>Available</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {equipment.map((item) => (
            <tr key={item._id}>
              <td>{item.name}</td>
              <td>{item.category}</td>
              <td>{item.condition}</td>
              <td>{item.quantity}</td>
              <td>{item.availableQuantity}</td>
              <td>
                <div className="action-buttons">
                  <button
                    onClick={() => handleEdit(item)}
                    className="btn btn-primary btn-sm"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(item._id)}
                    className="btn btn-danger btn-sm"
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {showModal && (
        <div className="modal">
          <div className="modal-content">
            <div className="modal-header">
              <h2>{editingEquipment ? 'Edit Equipment' : 'Add New Equipment'}</h2>
              <span className="close" onClick={handleCloseModal}>
                ×
              </span>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Category</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  required
                >
                  <option value="sports">Sports</option>
                  <option value="lab">Lab</option>
                  <option value="camera">Camera</option>
                  <option value="musical">Musical</option>
                  <option value="project">Project</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div className="form-group">
                <label>Condition</label>
                <select
                  name="condition"
                  value={formData.condition}
                  onChange={handleChange}
                  required
                >
                  <option value="excellent">Excellent</option>
                  <option value="good">Good</option>
                  <option value="fair">Fair</option>
                  <option value="poor">Poor</option>
                </select>
              </div>
              <div className="form-group">
                <label>Quantity</label>
                <input
                  type="number"
                  name="quantity"
                  value={formData.quantity}
                  onChange={handleChange}
                  min="1"
                  required
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                />
              </div>
              <button type="submit" className="btn btn-primary">
                {editingEquipment ? 'Update' : 'Create'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminEquipment;
