import React, { useState, useEffect, useContext } from 'react';
import { requestService } from '../services/requestService';
import { AuthContext } from '../context/AuthContext';
import { toast } from 'react-toastify';
import './RequestsList.css';

const RequestsList = () => {
  const { user } = useContext(AuthContext);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRequests();
  }, []);

  const loadRequests = async () => {
    try {
      const data = await requestService.getAll();
      setRequests(data);
    } catch (error) {
      console.error('Error loading requests:', error);
      toast.error('Failed to load requests');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (requestId, newStatus, rejectionReason = '') => {
    try {
      await requestService.update(requestId, {
        status: newStatus,
        rejectionReason,
      });
      toast.success('Request updated successfully');
      loadRequests();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update request');
    }
  };

  const handleCancel = async (requestId) => {
    if (window.confirm('Are you sure you want to cancel this request?')) {
      try {
        await requestService.delete(requestId);
        toast.success('Request cancelled');
        loadRequests();
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to cancel request');
      }
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return 'status-pending';
      case 'approved':
        return 'status-approved';
      case 'rejected':
        return 'status-rejected';
      case 'issued':
        return 'status-issued';
      case 'returned':
        return 'status-returned';
      default:
        return '';
    }
  };

  if (loading) {
    return <div className="container">Loading...</div>;
  }

  return (
    <div className="container">
      <h1>{user?.role === 'student' ? 'My Requests' : 'All Requests'}</h1>

      {requests.length === 0 ? (
        <p>No requests found.</p>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Equipment</th>
              <th>Quantity</th>
              <th>Borrow Date</th>
              <th>Return Date</th>
              <th>Status</th>
              <th>Reason</th>
              {user?.role !== 'student' && <th>Requested By</th>}
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {requests.map((request) => (
              <tr key={request._id}>
                <td>{request.equipment?.name}</td>
                <td>{request.quantity}</td>
                <td>{new Date(request.borrowDate).toLocaleDateString()}</td>
                <td>{new Date(request.returnDate).toLocaleDateString()}</td>
                <td>
                  <span className={`status-badge ${getStatusColor(request.status)}`}>
                    {request.status}
                  </span>
                </td>
                <td>{request.reason || '-'}</td>
                {user?.role !== 'student' && (
                  <td>
                    {request.user?.name} ({request.user?.role})
                  </td>
                )}
                <td>
                  <div className="action-buttons">
                    {user?.role === 'student' && request.status === 'pending' && (
                      <button
                        onClick={() => handleCancel(request._id)}
                        className="btn btn-danger btn-sm"
                      >
                        Cancel
                      </button>
                    )}
                    {['staff', 'admin'].includes(user?.role) && request.status === 'pending' && (
                      <>
                        <button
                          onClick={() => handleStatusUpdate(request._id, 'approved')}
                          className="btn btn-success btn-sm"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => {
                            const reason = prompt('Rejection reason:');
                            if (reason) {
                              handleStatusUpdate(request._id, 'rejected', reason);
                            }
                          }}
                          className="btn btn-danger btn-sm"
                        >
                          Reject
                        </button>
                      </>
                    )}
                    {['staff', 'admin'].includes(user?.role) && request.status === 'approved' && (
                      <button
                        onClick={() => handleStatusUpdate(request._id, 'issued')}
                        className="btn btn-primary btn-sm"
                      >
                        Issue
                      </button>
                    )}
                    {['staff', 'admin'].includes(user?.role) && request.status === 'issued' && (
                      <button
                        onClick={() => handleStatusUpdate(request._id, 'returned')}
                        className="btn btn-secondary btn-sm"
                      >
                        Mark Returned
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default RequestsList;
