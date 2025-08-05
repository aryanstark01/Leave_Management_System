import React, { useState, useEffect } from 'react';
import { Container, Card, Form, Button, Alert, Row, Col } from 'react-bootstrap';
import { leaveAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const LeaveApplication = () => {
  const { currentUser } = useAuth();
  const [formData, setFormData] = useState({
    leaveType: '',
    startDate: '',
    endDate: '',
    reason: ''
  });
  const [leaveBalances, setLeaveBalances] = useState({
    sick: 0,
    casual: 0,
    earned: 0
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchLeaveBalances();
  }, []);

  const fetchLeaveBalances = async () => {
    try {
      const [sickResponse, casualResponse, earnedResponse] = await Promise.all([
        leaveAPI.getRemainingLeave(currentUser.id, 'SICK'),
        leaveAPI.getRemainingLeave(currentUser.id, 'CASUAL'),
        leaveAPI.getRemainingLeave(currentUser.id, 'EARNED')
      ]);

      setLeaveBalances({
        sick: sickResponse.data,
        casual: casualResponse.data,
        earned: earnedResponse.data
      });
    } catch (err) {
      setError('Failed to fetch leave balances');
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const calculateDays = () => {
    if (formData.startDate && formData.endDate) {
      const start = new Date(formData.startDate);
      const end = new Date(formData.endDate);
      const diffTime = Math.abs(end - start);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
      return diffDays;
    }
    return 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const leaveData = {
        ...formData,
        numberOfDays: calculateDays()
      };

      await leaveAPI.applyLeave(currentUser.id, leaveData);
      setSuccess('Leave application submitted successfully!');
      setFormData({
        leaveType: '',
        startDate: '',
        endDate: '',
        reason: ''
      });
      fetchLeaveBalances();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit leave application');
    } finally {
      setLoading(false);
    }
  };

  const getLeaveBalanceColor = (type, balance) => {
    if (type === formData.leaveType) {
      const days = calculateDays();
      if (balance < days) return 'text-danger';
      if (balance < 5) return 'text-warning';
    }
    return 'text-success';
  };

  return (
    <Container>
      <Row>
        <Col md={8}>
          <Card>
            <Card.Header>
              <h4>Apply for Leave</h4>
            </Card.Header>
            <Card.Body>
              {error && <Alert variant="danger">{error}</Alert>}
              {success && <Alert variant="success">{success}</Alert>}

              <Form onSubmit={handleSubmit}>
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Leave Type</Form.Label>
                      <Form.Select
                        name="leaveType"
                        value={formData.leaveType}
                        onChange={handleChange}
                        required
                      >
                        <option value="">Select Leave Type</option>
                        <option value="SICK">Sick Leave</option>
                        <option value="CASUAL">Casual Leave</option>
                        <option value="EARNED">Earned Leave</option>
                      </Form.Select>
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Number of Days</Form.Label>
                      <Form.Control
                        type="text"
                        value={calculateDays()}
                        readOnly
                        className="bg-light"
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Start Date</Form.Label>
                      <Form.Control
                        type="date"
                        name="startDate"
                        value={formData.startDate}
                        onChange={handleChange}
                        min={new Date().toISOString().split('T')[0]}
                        required
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>End Date</Form.Label>
                      <Form.Control
                        type="date"
                        name="endDate"
                        value={formData.endDate}
                        onChange={handleChange}
                        min={formData.startDate || new Date().toISOString().split('T')[0]}
                        required
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <Form.Group className="mb-3">
                  <Form.Label>Reason</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    name="reason"
                    value={formData.reason}
                    onChange={handleChange}
                    placeholder="Please provide a reason for your leave request"
                    required
                  />
                </Form.Group>

                <Button
                  variant="primary"
                  type="submit"
                  disabled={loading}
                >
                  {loading ? 'Submitting...' : 'Submit Application'}
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>

        <Col md={4}>
          <Card>
            <Card.Header>
              <h5>Leave Balance</h5>
            </Card.Header>
            <Card.Body>
              <div className="mb-3">
                <strong>Sick Leave:</strong>
                <span className={`ms-2 ${getLeaveBalanceColor('SICK', leaveBalances.sick)}`}>
                  {leaveBalances.sick} days remaining
                </span>
              </div>
              <div className="mb-3">
                <strong>Casual Leave:</strong>
                <span className={`ms-2 ${getLeaveBalanceColor('CASUAL', leaveBalances.casual)}`}>
                  {leaveBalances.casual} days remaining
                </span>
              </div>
              <div className="mb-3">
                <strong>Earned Leave:</strong>
                <span className={`ms-2 ${getLeaveBalanceColor('EARNED', leaveBalances.earned)}`}>
                  {leaveBalances.earned} days remaining
                </span>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default LeaveApplication; 