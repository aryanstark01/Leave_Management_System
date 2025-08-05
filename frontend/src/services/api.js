import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// User APIs
export const userAPI = {
  login: (username, password) => 
    api.post('/users/login', null, { params: { username, password } }),
  
  createEmployee: (userData, managerId) => {
    console.log('API createEmployee called with:', { userData, managerId });
    const config = managerId ? { params: { managerId } } : {};
    console.log('API config:', config);
    return api.post('/users/employee', userData, config);
  },
  
  createManager: (userData) => {
    console.log('API createManager called with:', userData);
    return api.post('/users/manager', userData);
  },
  
  createAdmin: (userData) => {
    console.log('API createAdmin called with:', userData);
    return api.post('/users/admin', userData);
  },
  
 
  debugUser: (userData) => 
    api.post('/users/debug', userData),
  
  
  testPassword: (userData) => 
    api.post('/users/test-password', userData),
  
  getAllUsers: () => 
    api.get('/users'),
  
  getAllEmployees: () => 
    api.get('/users/employees'),
  
  getAllManagers: () => 
    api.get('/users/managers'),
  
  getEmployeesByManager: (managerId) => 
    api.get(`/users/manager/${managerId}/employees`),
  
  getUserById: (id) => 
    api.get(`/users/${id}`),
  
  updateLeaveBalance: (userId, sick, casual, earned) => 
    api.put(`/users/${userId}/leave-balance`, null, { 
      params: { sick, casual, earned } 
    }),
  
  resetLeaveBalances: () => 
    api.put('/users/reset-leave-balances'),
};


export const leaveAPI = {
  applyLeave: (employeeId, leaveData) => 
    api.post(`/leaves/apply/${employeeId}`, leaveData),
  
  withdrawLeave: (employeeId, leaveRequestId) => 
    api.put(`/leaves/withdraw/${employeeId}/${leaveRequestId}`),
  
  approveLeave: (managerId, leaveRequestId, comment) => 
    api.put(`/leaves/approve/${managerId}/${leaveRequestId}`, null, { 
      params: { comment } 
    }),
  
  rejectLeave: (managerId, leaveRequestId, comment) => 
    api.put(`/leaves/reject/${managerId}/${leaveRequestId}`, null, { 
      params: { comment } 
    }),
  
  getLeaveHistoryByEmployee: (employeeId) => 
    api.get(`/leaves/history/${employeeId}`),
  
  getAllLeaveRequestsByManager: (managerId) => 
    api.get(`/leaves/manager/${managerId}`),
  
  getLeaveLogsByManager: (managerId) => 
    api.get(`/leaves/logs/${managerId}`),
  
  getAllLeaveRequests: () => 
    api.get('/leaves'),
  
  getLeaveRequestById: (leaveRequestId) => 
    api.get(`/leaves/${leaveRequestId}`),
  
  getLeaveRequestsByStatus: (status) => 
    api.get(`/leaves/status/${status}`),
  
  getRemainingLeave: (employeeId, leaveType) => 
    api.get(`/leaves/remaining/${employeeId}/${leaveType}`),
};


export const holidayAPI = {
  addHoliday: (holidayData) => 
    api.post('/holidays', holidayData),
  
  getAllHolidays: () => 
    api.get('/holidays'),
  
  getUpcomingHolidays: () => 
    api.get('/holidays/upcoming'),
  
  getHolidaysByYear: (year) => 
    api.get(`/holidays/year/${year}`),
  
  deleteHoliday: (holidayId) => 
    api.delete(`/holidays/${holidayId}`),
  
  isHoliday: (date) => 
    api.get('/holidays/is-holiday', { params: { date } }),
};

export default api; 