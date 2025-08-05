import React, { useState, useEffect } from 'react';
import { Container, Card, Form, Button, Table, Alert, Modal, Badge } from 'react-bootstrap';
import { holidayAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const HolidayManagement = () => {
  const { currentUser } = useAuth();
  const [holidays, setHolidays] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    date: '',
    description: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchHolidays();
  }, []);

  const fetchHolidays = async () => {
    try {
      const response = await holidayAPI.getAllHolidays();
      setHolidays(response.data);
    } catch (err) {
      setError('Failed to fetch holidays');
    }
  };

  const handleShowModal = () => {
    setShowModal(true);
    setFormData({
      name: '',
      date: '',
      description: ''
    });
    setError('');
    setSuccess('');
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setFormData({
      name: '',
      date: '',
      description: ''
    });
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      await holidayAPI.addHoliday(formData);
      setSuccess('Holiday added successfully!');
      handleCloseModal();
      fetchHolidays();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add holiday');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (holidayId) => {
    if (window.confirm('Are you sure you want to delete this holiday?')) {
      try {
        await holidayAPI.deleteHoliday(holidayId);
        setSuccess('Holiday deleted successfully!');
        fetchHolidays();
      } catch (err) {
        setError('Failed to delete holiday');
      }
    }
  };

  const isUpcoming = (date) => {
    return new Date(date) > new Date();
  };

  return (
    <Container>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Holiday Management</h2>
        {currentUser.role === 'ADMIN' && (
          <Button variant="primary" onClick={handleShowModal}>
            Add Holiday
          </Button>
        )}
      </div>

      {error && <Alert variant="danger">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}

      <Card>
        <Card.Header>
          <h5>All Holidays</h5>
        </Card.Header>
        <Card.Body>
          <Table striped bordered hover>
            <thead>
              <tr>
                <th>Name</th>
                <th>Date</th>
                <th>Description</th>
                <th>Status</th>
                {currentUser.role === 'ADMIN' && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {holidays.map((holiday) => (
                <tr key={holiday.id}>
                  <td>{holiday.name}</td>
                  <td>{new Date(holiday.date).toLocaleDateString()}</td>
                  <td>{holiday.description || '-'}</td>
                  <td>
                    {isUpcoming(holiday.date) ? (
                      <Badge bg="success">Upcoming</Badge>
                    ) : (
                      <Badge bg="secondary">Past</Badge>
                    )}
                  </td>
                  {currentUser.role === 'ADMIN' && (
                    <td>
                      <Button
                        variant="outline-danger"
                        size="sm"
                        onClick={() => handleDelete(holiday.id)}
                      >
                        Delete
                      </Button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </Table>

          {holidays.length === 0 && (
            <div className="text-center text-muted mt-4">
              <p>No holidays found.</p>
            </div>
          )}
        </Card.Body>
      </Card>

      
      <Modal show={showModal} onHide={handleCloseModal}>
        <Modal.Header closeButton>
          <Modal.Title>Add Holiday</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Holiday Name</Form.Label>
              <Form.Control
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter holiday name"
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Date</Form.Label>
              <Form.Control
                type="date"
                name="date"
                value={formData.date}
                onChange={handleChange}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Description (Optional)</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Enter holiday description"
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={handleCloseModal}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={loading}>
              {loading ? 'Adding...' : 'Add Holiday'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
};

export default HolidayManagement; 