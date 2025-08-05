import React from 'react';
import { Navbar, Nav, Container, Button, Badge } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const NavigationBar = () => {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getRoleBadge = (role) => {
    const variant = role === 'ADMIN' ? 'danger' : role === 'MANAGER' ? 'warning' : 'success';
    return <Badge bg={variant} className="role-badge">{role}</Badge>;
  };

  return (
    <Navbar bg="dark" variant="dark" expand="lg" className="mb-4">
      <Container>
        <Navbar.Brand href="/dashboard">Leave Management System</Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            <Nav.Link href="/dashboard">Dashboard</Nav.Link>
            {currentUser?.role === 'ADMIN' && (
              <>
                <Nav.Link href="/users">Users</Nav.Link>
                <Nav.Link href="/holidays">Holidays</Nav.Link>
              </>
            )}
            {currentUser?.role === 'MANAGER' && (
              <>
                <Nav.Link href="/leave-requests">Leave Requests</Nav.Link>
                <Nav.Link href="/employees">My Employees</Nav.Link>
              </>
            )}
            {currentUser?.role === 'EMPLOYEE' && (
              <>
                <Nav.Link href="/apply-leave">Apply Leave</Nav.Link>
                <Nav.Link href="/my-leaves">My Leaves</Nav.Link>
              </>
            )}
            <Nav.Link href="/holidays">Holidays</Nav.Link>
          </Nav>
          <Nav>
            <Navbar.Text className="me-3">
              Welcome, {currentUser?.firstName} {currentUser?.lastName} {getRoleBadge(currentUser?.role)}
            </Navbar.Text>
            <Button variant="outline-light" onClick={handleLogout}>
              Logout
            </Button>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default NavigationBar; 