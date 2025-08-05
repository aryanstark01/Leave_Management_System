package com.leave.service;

import com.leave.entity.LeaveRequest;
import com.leave.enums.LeaveStatus;
import java.util.List;

public interface LeaveRequestService {
    LeaveRequest applyLeave(Long employeeId, LeaveRequest leaveRequest);
    LeaveRequest approveLeave(Long managerId, Long leaveRequestId, String comment);
    LeaveRequest rejectLeave(Long managerId, Long leaveRequestId, String comment);
    LeaveRequest withdrawLeave(Long employeeId, Long leaveRequestId);
    List<LeaveRequest> getLeaveHistoryByEmployee(Long employeeId);
    List<LeaveRequest> getAllLeaveRequestsByManager(Long managerId);
    List<LeaveRequest> getAllLeaveRequests();
    LeaveRequest getLeaveRequestById(Long leaveRequestId);
    List<LeaveRequest> getLeaveLogsByManager(Long managerId);
    List<LeaveRequest> getLeaveRequestsByStatus(LeaveStatus status);
    int getRemainingLeave(Long employeeId, String leaveType);
} 