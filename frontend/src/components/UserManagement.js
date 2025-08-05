import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Table, Modal, Alert, Badge } from 'react-bootstrap';
import { userAPI } from '../services/api';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [managers, setManagers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('');
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    firstName: '',
    lastName: '',
    email: '',
    managerId: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchUsers();
    fetchManagers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await userAPI.getAllUsers();
      setUsers(response.data);
    } catch (err) {
      setError('Failed to fetch users');
    }
  };

  const fetchManagers = async () => {
    try {
      const response = await userAPI.getAllManagers();
      setManagers(response.data);
    } catch (err) {
      setError('Failed to fetch managers');
    }
  };

  const handleShowModal = (type) => {
    setModalType(type);
    setShowModal(true);
    setFormData({
      username: '',
      password: '',
      firstName: '',
      lastName: '',
      email: '',
      managerId: ''
    });
    setError('');
    setSuccess('');
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setFormData({
      username: '',
      password: '',
      firstName: '',
      lastName: '',
      email: '',
      managerId: ''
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
      
      const payload = {
        username: formData.username,
        password: formData.password,
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email
      };
      
      // Debug logging
      console.log('Form data:', formData);
      console.log('Payload being sent:', payload);
      console.log('Password length:', formData.password ? formData.password.length : 'null/undefined');
      
      let response;
      if (modalType === 'employee') {
        // Convert empty string to null for managerId
        const managerId = formData.managerId && formData.managerId.trim() !== '' ? formData.managerId : null;
        console.log('Creating employee with managerId:', managerId);
        response = await userAPI.createEmployee(payload, managerId);
      } else if (modalType === 'manager') {
        console.log('Creating manager');
        response = await userAPI.createManager(payload);
      } else if (modalType === 'admin') {
        console.log('Creating admin');
        response = await userAPI.createAdmin(payload);
      }

      setSuccess(`${modalType.charAt(0).toUpperCase() + modalType.slice(1)} created successfully!`);
      handleCloseModal();
      fetchUsers();
    } catch (err) {
      console.error('Error creating user:', err.response?.data || err.message);
      console.error('Full error object:', err);
      setError(err.response?.data || 'Failed to create user');
    } finally {
      setLoading(false);
    }
  };

  const getRoleBadge = (role) => {
    const variant = role === 'ADMIN' ? 'danger' : role === 'MANAGER' ? 'warning' : 'success';
    return <Badge bg={variant}>{role}</Badge>;
  };

  return (
    <Container>
      <Row className="mb-4">
        <Col>
          <h2>User Management</h2>
        </Col>
        <Col xs="auto">
          <Button variant="success" onClick={() => handleShowModal('employee')} className="me-2">
            Add Employee
          </Button>
          <Button variant="warning" onClick={() => handleShowModal('manager')} className="me-2">
            Add Manager
          </Button>
          <Button variant="danger" onClick={() => handleShowModal('admin')}>
            Add Admin
          </Button>
        </Col>
      </Row>

      {error && <Alert variant="danger">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}

      <Card>
        <Card.Header>
          <h5>All Users</h5>
        </Card.Header>
        <Card.Body>
          <Table striped bordered hover>
            <thead>
              <tr>
                <th>Name</th>
                <th>Username</th>
                <th>Email</th>
                <th>Role</th>
                <th>Manager</th>
                <th>Leave Balance</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td>{user.firstName} {user.lastName}</td>
                  <td>{user.username}</td>
                  <td>{user.email}</td>
                  <td>{getRoleBadge(user.role)}</td>
                  <td>{user.manager ? `${user.manager.firstName} ${user.manager.lastName}` : '-'}</td>
                  <td>
                    {user.role === 'EMPLOYEE' && (
                      <div>
                        <small>Sick: {user.sickLeaveBalance} | </small>
                        <small>Casual: {user.casualLeaveBalance} | </small>
                        <small>Earned: {user.earnedLeaveBalance}</small>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card.Body>
      </Card>

      
      <Modal show={showModal} onHide={handleCloseModal} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Create {modalType.charAt(0).toUpperCase() + modalType.slice(1)}</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>First Name</Form.Label>
                  <Form.Control
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Last Name</Form.Label>
                  <Form.Control
                    type="text"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Username</Form.Label>
                  <Form.Control
                    type="text"
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Password</Form.Label>
                  <Form.Control
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    autoComplete="new-password"
                  />
                </Form.Group>
              </Col>
            </Row>
            <Form.Group className="mb-3">
              <Form.Label>Email</Form.Label>
              <Form.Control
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </Form.Group>
            {modalType === 'employee' && (
              <Form.Group className="mb-3">
                <Form.Label>Manager (Optional)</Form.Label>
                <Form.Select
                  name="managerId"
                  value={formData.managerId}
                  onChange={handleChange}
                >
                  <option value="">Select Manager</option>
                  {managers.map((manager) => (
                    <option key={manager.id} value={manager.id}>
                      {manager.firstName} {manager.lastName}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            )}
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={handleCloseModal}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={loading}>
              {loading ? 'Creating...' : 'Create'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
};

export default UserManagement; 