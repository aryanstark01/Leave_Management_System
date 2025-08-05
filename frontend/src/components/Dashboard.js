import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Badge, Alert } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import { userAPI, leaveAPI, holidayAPI } from '../services/api';

const Dashboard = () => {
  const { currentUser } = useAuth();
  const [stats, setStats] = useState({});
  const [upcomingHolidays, setUpcomingHolidays] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      
      const holidaysResponse = await holidayAPI.getUpcomingHolidays();
      setUpcomingHolidays(holidaysResponse.data);

      
      if (currentUser.role === 'ADMIN') {
        const [usersResponse, leavesResponse] = await Promise.all([
          userAPI.getAllUsers(),
          leaveAPI.getAllLeaveRequests()
        ]);
        
        setStats({
          totalUsers: usersResponse.data.length,
          totalLeaves: leavesResponse.data.length,
          pendingLeaves: leavesResponse.data.filter(leave => leave.status === 'PENDING').length
        });
      } else if (currentUser.role === 'MANAGER') {
        const [employeesResponse, leavesResponse] = await Promise.all([
          userAPI.getEmployeesByManager(currentUser.id),
          leaveAPI.getAllLeaveRequestsByManager(currentUser.id)
        ]);
          
        setStats({
          totalEmployees: employeesResponse.data.length,
          totalLeaves: leavesResponse.data.length,
          pendingLeaves: leavesResponse.data.filter(leave => leave.status === 'PENDING').length
        });
      } else if (currentUser.role === 'EMPLOYEE') {
        const [sickLeave, casualLeave, earnedLeave, leavesResponse] = await Promise.all([
          leaveAPI.getRemainingLeave(currentUser.id, 'SICK'),
          leaveAPI.getRemainingLeave(currentUser.id, 'CASUAL'),
          leaveAPI.getRemainingLeave(currentUser.id, 'EARNED'),
          leaveAPI.getLeaveHistoryByEmployee(currentUser.id)
        ]);
        
        setStats({
          sickLeaveBalance: sickLeave.data,
          casualLeaveBalance: casualLeave.data,
          earnedLeaveBalance: earnedLeave.data,
          totalLeaves: leavesResponse.data.length,
          approvedLeaves: leavesResponse.data.filter(leave => leave.status === 'APPROVED').length
        });
      }
    } catch (err) {
      setError('Failed to load dashboard data');
      console.error('Dashboard error:', err);
    } finally {
      setLoading(false);
    }
  };

  const renderAdminDashboard = () => (
    <Row>
      <Col md={4}>
        <Card className="text-center">
          <Card.Body>
            <Card.Title>Total Users</Card.Title>
            <h2 className="text-primary">{stats.totalUsers || 0}</h2>
          </Card.Body>
        </Card>
      </Col>
      <Col md={4}>
        <Card className="text-center">
          <Card.Body>
            <Card.Title>Total Leave Requests</Card.Title>
            <h2 className="text-info">{stats.totalLeaves || 0}</h2>
          </Card.Body>
        </Card>
      </Col>
      <Col md={4}>
        <Card className="text-center">
          <Card.Body>
            <Card.Title>Pending Requests</Card.Title>
            <h2 className="text-warning">{stats.pendingLeaves || 0}</h2>
          </Card.Body>
        </Card>
      </Col>
    </Row>
  );

  const renderManagerDashboard = () => (
    <Row>
      <Col md={4}>
        <Card className="text-center">
          <Card.Body>
            <Card.Title>My Employees</Card.Title>
            <h2 className="text-success">{stats.totalEmployees || 0}</h2>
          </Card.Body>
        </Card>
      </Col>
      <Col md={4}>
        <Card className="text-center">
          <Card.Body>
            <Card.Title>Leave Requests</Card.Title>
            <h2 className="text-info">{stats.totalLeaves || 0}</h2>
          </Card.Body>
        </Card>
      </Col>
      <Col md={4}>
        <Card className="text-center">
          <Card.Body>
            <Card.Title>Pending Approvals</Card.Title>
            <h2 className="text-warning">{stats.pendingLeaves || 0}</h2>
          </Card.Body>
        </Card>
      </Col>
    </Row>
  );

  const renderEmployeeDashboard = () => (
    <Row>
      <Col md={3}>
        <Card className="text-center">
          <Card.Body>
            <Card.Title>Sick Leave</Card.Title>
            <h2 className="text-danger">{stats.sickLeaveBalance || 0}</h2>
          </Card.Body>
        </Card>
      </Col>
      <Col md={3}>
        <Card className="text-center">
          <Card.Body>
            <Card.Title>Casual Leave</Card.Title>
            <h2 className="text-warning">{stats.casualLeaveBalance || 0}</h2>
          </Card.Body>
        </Card>
      </Col>
      <Col md={3}>
        <Card className="text-center">
          <Card.Body>
            <Card.Title>Earned Leave</Card.Title>
            <h2 className="text-success">{stats.earnedLeaveBalance || 0}</h2>
          </Card.Body>
        </Card>
      </Col>
      <Col md={3}>
        <Card className="text-center">
          <Card.Body>
            <Card.Title>Total Leaves</Card.Title>
            <h2 className="text-info">{stats.totalLeaves || 0}</h2>
          </Card.Body>
        </Card>
      </Col>
    </Row>
  );

  if (loading) {
    return <div className="text-center mt-5">Loading...</div>;
  }

  return (
    <Container>
      <div className="dashboard-stats">
        <h2>Welcome, {currentUser.firstName} {currentUser.lastName}</h2>
        <p>Role: {getRoleBadge(currentUser.role)}</p>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}

      <Row className="mb-4">
        <Col>
          {currentUser.role === 'ADMIN' && renderAdminDashboard()}
          {currentUser.role === 'MANAGER' && renderManagerDashboard()}
          {currentUser.role === 'EMPLOYEE' && renderEmployeeDashboard()}
        </Col>
      </Row>

      <Row>
        <Col>
          <Card>
            <Card.Header>
              <h5>Upcoming Holidays</h5>
            </Card.Header>
            <Card.Body>
              {upcomingHolidays.length > 0 ? (
                <div>
                  {upcomingHolidays.slice(0, 5).map((holiday) => (
                    <div key={holiday.id} className="d-flex justify-content-between align-items-center mb-2">
                      <span>{holiday.name}</span>
                      <Badge bg="info">{new Date(holiday.date).toLocaleDateString()}</Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted">No upcoming holidays</p>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

const getRoleBadge = (role) => {
  const variant = role === 'ADMIN' ? 'danger' : role === 'MANAGER' ? 'warning' : 'success';
  return <Badge bg={variant}>{role}</Badge>;
};

export default Dashboard; 