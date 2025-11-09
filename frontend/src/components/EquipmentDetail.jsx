import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { equipmentService } from '../services/equipmentService';
import { requestService } from '../services/requestService';
import { AuthContext } from '../context/AuthContext';
import { toast } from 'react-toastify';
import './EquipmentDetail.css';

const EquipmentDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [equipment, setEquipment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [requestData, setRequestData] = useState({
    quantity: 1,
    borrowDate: '',
    returnDate: '',
    reason: '',
  });

  useEffect(() => {
    loadEquipment();
  }, [id]);

  const loadEquipment = async () => {
    try {
      const data = await equipmentService.getById(id);
      setEquipment(data);
    } catch (error) {
      console.error('Error loading equipment:', error);
      toast.error('Failed to load equipment details');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestChange = (e) => {
    setRequestData({
      ...requestData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmitRequest = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please login to make a request');
      navigate('/login');
      return;
    }

    try {
      await requestService.create({
        equipment: id,
        ...requestData,
      });
      toast.success('Request submitted successfully!');
      setShowRequestModal(false);
      setRequestData({
        quantity: 1,
        borrowDate: '',
        returnDate: '',
        reason: '',
      });
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Failed to submit request'
      );
    }
  };

  if (loading) {
    return <div className="container">Loading...</div>;
  }

  if (!equipment) {
    return <div className="container">Equipment not found</div>;
  }

  return (
    <div className="container">
      <button onClick={() => navigate(-1)} className="btn btn-secondary">
        ← Back
      </button>

      <div className="equipment-detail-card">
        <h1>{equipment.name}</h1>
        <div className="equipment-header">
          <span className="category">{equipment.category}</span>
          <span
            className={`status-badge ${
              equipment.availableQuantity > 0
                ? 'status-available'
                : 'status-unavailable'
            }`}
          >
            {equipment.availableQuantity > 0
              ? 'Available'
              : 'Unavailable'}
          </span>
        </div>

        <div className="equipment-info">
          <div className="info-row">
            <strong>Condition:</strong>
            <span>{equipment.condition}</span>
          </div>
          <div className="info-row">
            <strong>Total Quantity:</strong>
            <span>{equipment.quantity}</span>
          </div>
          <div className="info-row">
            <strong>Available Quantity:</strong>
            <span>{equipment.availableQuantity}</span>
          </div>
          {equipment.description && (
            <div className="info-row">
              <strong>Description:</strong>
              <p>{equipment.description}</p>
            </div>
          )}
        </div>

        {user && equipment.availableQuantity > 0 && (
          <button
            onClick={() => setShowRequestModal(true)}
            className="btn btn-primary"
          >
            Request Equipment
          </button>
        )}

        {!user && (
          <p>
            Please <a href="/login">login</a> to request equipment.
          </p>
        )}
      </div>

      {showRequestModal && (
        <div className="modal">
          <div className="modal-content">
            <div className="modal-header">
              <h2>Request Equipment</h2>
              <span
                className="close"
                onClick={() => setShowRequestModal(false)}
              >
                ×
              </span>
            </div>
            <form onSubmit={handleSubmitRequest}>
              <div className="form-group">
                <label>Quantity</label>
                <input
                  type="number"
                  name="quantity"
                  value={requestData.quantity}
                  onChange={handleRequestChange}
                  min="1"
                  max={equipment.availableQuantity}
                  required
                />
              </div>
              <div className="form-group">
                <label>Borrow Date</label>
                <input
                  type="date"
                  name="borrowDate"
                  value={requestData.borrowDate}
                  onChange={handleRequestChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Return Date</label>
                <input
                  type="date"
                  name="returnDate"
                  value={requestData.returnDate}
                  onChange={handleRequestChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Reason</label>
                <textarea
                  name="reason"
                  value={requestData.reason}
                  onChange={handleRequestChange}
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary">
                Submit Request
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default EquipmentDetail;
