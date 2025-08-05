import React, { useState, useEffect } from 'react';
import { Container, Card, Table, Button, Alert, Badge, Modal, Form, Row, Col } from 'react-bootstrap';
import { leaveAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const LeaveRequests = () => {
  const { currentUser } = useAuth();
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showActionModal, setShowActionModal] = useState(false);
  const [selectedLeave, setSelectedLeave] = useState(null);
  const [actionType, setActionType] = useState('');
  const [comment, setComment] = useState('');

  useEffect(() => {
    fetchLeaves();
  }, []);

  const fetchLeaves = async () => {
    try {
      setLoading(true);
      const response = await leaveAPI.getAllLeaveRequestsByManager(currentUser.id);
      setLeaves(response.data);
    } catch (err) {
      setError('Failed to fetch leave requests');
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async () => {
    try {
      if (actionType === 'approve') {
        await leaveAPI.approveLeave(currentUser.id, selectedLeave.id, comment);
        setSuccess('Leave request approved successfully!');
      } else if (actionType === 'reject') {
        await leaveAPI.rejectLeave(currentUser.id, selectedLeave.id, comment);
        setSuccess('Leave request rejected successfully!');
      }
      
      setShowActionModal(false);
      setSelectedLeave(null);
      setActionType('');
      setComment('');
      fetchLeaves();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to process leave request');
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

  const canTakeAction = (leave) => {
    return leave.status === 'PENDING';
  };

  if (loading) {
    return <div className="text-center mt-5">Loading...</div>;
  }

  return (
    <Container>
      <Card>
        <Card.Header>
          <h4>Leave Requests</h4>
        </Card.Header>
        <Card.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          {success && <Alert variant="success">{success}</Alert>}

          <Table striped bordered hover>
            <thead>
              <tr>
                <th>Employee</th>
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
                  <td>
                    {leave.employeeName ? leave.employeeName : <span style={{ color: 'red' }}>[No Employee]</span>}
                  </td>
                  <td>{getLeaveTypeBadge(leave.leaveType)}</td>
                  <td>{new Date(leave.startDate).toLocaleDateString()}</td>
                  <td>{new Date(leave.endDate).toLocaleDateString()}</td>
                  <td>{leave.numberOfDays}</td>
                  <td>{leave.reason}</td>
                  <td>{getStatusBadge(leave.status)}</td>
                  <td>{new Date(leave.appliedAt).toLocaleDateString()}</td>
                  <td>
                    {canTakeAction(leave) && (
                      <div>
                        <Button
                          variant="success"
                          size="sm"
                          className="me-1"
                          onClick={() => {
                            setSelectedLeave(leave);
                            setActionType('approve');
                            setShowActionModal(true);
                          }}
                        >
                          Approve
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => {
                            setSelectedLeave(leave);
                            setActionType('reject');
                            setShowActionModal(true);
                          }}
                        >
                          Reject
                        </Button>
                      </div>
                    )}
                    {leave.managerComment && (
                      <div className="mt-1">
                        <small className="text-muted">
                          <strong>Your Comment:</strong> {leave.managerComment}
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
              <p>No leave requests found.</p>
            </div>
          )}
        </Card.Body>
      </Card>

      {/* Action Modal */}
      <Modal show={showActionModal} onHide={() => setShowActionModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>
            {actionType === 'approve' ? 'Approve' : 'Reject'} Leave Request
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Row>
            <Col>
              <strong>Employee:</strong> {selectedLeave?.employee
                ? <>{selectedLeave.employee.firstName} {selectedLeave.employee.lastName}</>
                : <span className="text-danger">[No Employee]</span>
              }
            </Col>
          </Row>
          <Row className="mt-2">
            <Col>
              <strong>Leave Type:</strong> {selectedLeave?.leaveType}
            </Col>
          </Row>
          <Row className="mt-2">
            <Col>
              <strong>Duration:</strong> {selectedLeave?.startDate} to {selectedLeave?.endDate} ({selectedLeave?.numberOfDays} days)
            </Col>
          </Row>
          <Row className="mt-2">
            <Col>
              <strong>Reason:</strong> {selectedLeave?.reason}
            </Col>
          </Row>
          <Form.Group className="mt-3">
            <Form.Label>Comment (Optional)</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={`Add a comment for ${actionType === 'approve' ? 'approval' : 'rejection'}...`}
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowActionModal(false)}>
            Cancel
          </Button>
          <Button
            variant={actionType === 'approve' ? 'success' : 'danger'}
            onClick={handleAction}
          >
            {actionType === 'approve' ? 'Approve' : 'Reject'}
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default LeaveRequests; 