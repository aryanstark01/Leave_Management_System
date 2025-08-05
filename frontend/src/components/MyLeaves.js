import React, { useState, useEffect } from 'react';
import { Container, Card, Table, Button, Alert, Badge, Modal, Form } from 'react-bootstrap';
import { leaveAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const MyLeaves = () => {
  const { currentUser } = useAuth();
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [selectedLeave, setSelectedLeave] = useState(null);

  useEffect(() => {
    fetchLeaves();
  }, []);

  const fetchLeaves = async () => {
    try {
      setLoading(true);
      setError('');
      console.log('Fetching leave history for employee ID:', currentUser.id);
      const response = await leaveAPI.getLeaveHistoryByEmployee(currentUser.id);
      console.log('Leave history response:', response.data);
      setLeaves(response.data);
    } catch (err) {
      console.error('Error fetching leave history:', err);
      setError(err.response?.data?.message || 'Failed to fetch leave history. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleWithdraw = async () => {
    try {
      await leaveAPI.withdrawLeave(currentUser.id, selectedLeave.id);
      setSuccess('Leave withdrawn successfully!');
      setShowWithdrawModal(false);
      setSelectedLeave(null);
      fetchLeaves();
      
      if (typeof window.fetchLeaveBalances === 'function') {
        window.fetchLeaveBalances();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to withdraw leave');
    }
  };

  const getStatusBadge = (status) => {
    const variants = {
      PENDING: 'warning',
      APPROVED: 'success',
      REJECTED: 'danger',
      WITHDRAWN: 'secondary'
    };
    return <Badge bg={variants[status]}>{status}</Badge>;
  };

  const getLeaveTypeBadge = (type) => {
    const variants = {
      SICK: 'danger',
      CASUAL: 'warning',
      EARNED: 'info'
    };
    return <Badge bg={variants[type]}>{type}</Badge>;
  };

  const canWithdraw = (leave) => {
    return leave.status === 'PENDING' || leave.status === 'APPROVED';
  };

  if (loading) {
    return <div className="text-center mt-5">Loading...</div>;
  }

  return (
    <Container>
      <Card>
        <Card.Header>
          <h4>My Leave History</h4>
        </Card.Header>
        <Card.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          {success && <Alert variant="success">{success}</Alert>}

          <Table striped bordered hover>
            <thead>
              <tr>
                <th>Leave Type</th>
                <th>Start Date</th>
                <th>End Date</th>
                <th>Days</th>
                <th>Reason</th>
                <th>Status</th>
                <th>Applied On</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {leaves.map((leave) => (
                <tr key={leave.id}>
                  <td>{getLeaveTypeBadge(leave.leaveType)}</td>
                  <td>{new Date(leave.startDate).toLocaleDateString()}</td>
                  <td>{new Date(leave.endDate).toLocaleDateString()}</td>
                  <td>{leave.numberOfDays}</td>
                  <td>{leave.reason}</td>
                  <td>{getStatusBadge(leave.status)}</td>
                  <td>{new Date(leave.appliedAt).toLocaleDateString()}</td>
                  <td>
                    {canWithdraw(leave) && (
                      <Button
                        variant="outline-danger"
                        size="sm"
                        onClick={() => {
                          setSelectedLeave(leave);
                          setShowWithdrawModal(true);
                        }}
                      >
                        Withdraw
                      </Button>
                    )}
                    {leave.managerComment && (
                      <div className="mt-1">
                        <small className="text-muted">
                          <strong>Manager Comment:</strong> {leave.managerComment}
                        </small>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>

          {leaves.length === 0 && (
            <div className="text-center text-muted mt-4">
              <p>No leave history found.</p>
            </div>
          )}
        </Card.Body>
      </Card>

      
      <Modal show={showWithdrawModal} onHide={() => setShowWithdrawModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Withdrawal</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Are you sure you want to withdraw this leave request?
          <br />
          <strong>Leave Type:</strong> {selectedLeave?.leaveType}
          <br />
          <strong>Duration:</strong> {selectedLeave?.startDate} to {selectedLeave?.endDate}
          <br />
          <strong>Days:</strong> {selectedLeave?.numberOfDays}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowWithdrawModal(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleWithdraw}>
            Confirm Withdrawal
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default MyLeaves; 