package com.leave.service.impl;

import com.leave.entity.LeaveRequest;
import com.leave.entity.User;
import com.leave.enums.LeaveStatus;
import com.leave.enums.LeaveType;
import com.leave.exception.BadRequestException;
import com.leave.exception.ResourceNotFoundException;
import com.leave.repository.LeaveRequestRepository;
import com.leave.repository.UserRepository;
import com.leave.service.LeaveRequestService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
public class LeaveRequestServiceImpl implements LeaveRequestService {

    @Autowired
    private LeaveRequestRepository leaveRequestRepository;

    @Autowired
    private UserRepository userRepository;

    @Override
    @Transactional
    public LeaveRequest applyLeave(Long employeeId, LeaveRequest leaveRequest) {
        User employee = userRepository.findById(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", employeeId));
        if (employee.getRole() != com.leave.enums.UserRole.EMPLOYEE) {
            throw new BadRequestException("Only employees can apply for leave");
        }
        int days = (int) ChronoUnit.DAYS.between(leaveRequest.getStartDate(), leaveRequest.getEndDate()) + 1;
        leaveRequest.setNumberOfDays(days);
        leaveRequest.setEmployee(employee);
        leaveRequest.setStatus(LeaveStatus.PENDING);
        // Check leave balance
        switch (leaveRequest.getLeaveType()) {
            case SICK -> {
                if (employee.getSickLeaveBalance() < days) throw new BadRequestException("Insufficient sick leave balance");
            }
            case CASUAL -> {
                if (employee.getCasualLeaveBalance() < days) throw new BadRequestException("Insufficient casual leave balance");
            }
            case EARNED -> {
                if (employee.getEarnedLeaveBalance() < days) throw new BadRequestException("Insufficient earned leave balance");
            }
        }
        return leaveRequestRepository.save(leaveRequest);
    }

    @Override
    @Transactional
    public LeaveRequest approveLeave(Long managerId, Long leaveRequestId, String comment) {
        User manager = userRepository.findById(managerId)
                .orElseThrow(() -> new ResourceNotFoundException("Manager", "id", managerId));
        if (manager.getRole() != com.leave.enums.UserRole.MANAGER) {
            throw new BadRequestException("Only managers can approve leave");
        }
        LeaveRequest leaveRequest = leaveRequestRepository.findById(leaveRequestId)
                .orElseThrow(() -> new ResourceNotFoundException("LeaveRequest", "id", leaveRequestId));
        if (leaveRequest.getStatus() != LeaveStatus.PENDING) {
            throw new BadRequestException("Leave request is not pending");
        }
        leaveRequest.setStatus(LeaveStatus.APPROVED);
        leaveRequest.setApprovedBy(manager);
        leaveRequest.setManagerComment(comment);
        leaveRequest.setApprovedAt(java.time.LocalDateTime.now());
        // Deduct leave balance
        User employee = leaveRequest.getEmployee();
        int days = leaveRequest.getNumberOfDays();
        switch (leaveRequest.getLeaveType()) {
            case SICK -> employee.setSickLeaveBalance(employee.getSickLeaveBalance() - days);
            case CASUAL -> employee.setCasualLeaveBalance(employee.getCasualLeaveBalance() - days);
            case EARNED -> employee.setEarnedLeaveBalance(employee.getEarnedLeaveBalance() - days);
        }
        userRepository.save(employee);
        return leaveRequestRepository.save(leaveRequest);
    }

    @Override
    @Transactional
    public LeaveRequest rejectLeave(Long managerId, Long leaveRequestId, String comment) {
        User manager = userRepository.findById(managerId)
                .orElseThrow(() -> new ResourceNotFoundException("Manager", "id", managerId));
        if (manager.getRole() != com.leave.enums.UserRole.MANAGER) {
            throw new BadRequestException("Only managers can reject leave");
        }
        LeaveRequest leaveRequest = leaveRequestRepository.findById(leaveRequestId)
                .orElseThrow(() -> new ResourceNotFoundException("LeaveRequest", "id", leaveRequestId));
        if (leaveRequest.getStatus() != LeaveStatus.PENDING) {
            throw new BadRequestException("Leave request is not pending");
        }
        leaveRequest.setStatus(LeaveStatus.REJECTED);
        leaveRequest.setApprovedBy(manager);
        leaveRequest.setManagerComment(comment);
        leaveRequest.setApprovedAt(java.time.LocalDateTime.now());
        return leaveRequestRepository.save(leaveRequest);
    }

    @Override
    @Transactional
    public LeaveRequest withdrawLeave(Long employeeId, Long leaveRequestId) {
        User employee = userRepository.findById(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", employeeId));
        LeaveRequest leaveRequest = leaveRequestRepository.findById(leaveRequestId)
                .orElseThrow(() -> new ResourceNotFoundException("LeaveRequest", "id", leaveRequestId));
        if (!leaveRequest.getEmployee().getId().equals(employeeId)) {
            throw new BadRequestException("You can only withdraw your own leave requests");
        }
        if (leaveRequest.getStatus() == LeaveStatus.WITHDRAWN) {
            throw new BadRequestException("Leave request already withdrawn");
        }
        
        if (leaveRequest.getStatus() == LeaveStatus.APPROVED) {
            int days = leaveRequest.getNumberOfDays();
            switch (leaveRequest.getLeaveType()) {
                case SICK -> employee.setSickLeaveBalance(employee.getSickLeaveBalance() + days);
                case CASUAL -> employee.setCasualLeaveBalance(employee.getCasualLeaveBalance() + days);
                case EARNED -> employee.setEarnedLeaveBalance(employee.getEarnedLeaveBalance() + days);
            }
            userRepository.save(employee);
        }
        leaveRequest.setStatus(LeaveStatus.WITHDRAWN);
        return leaveRequestRepository.save(leaveRequest);
    }

    @Override
    public List<LeaveRequest> getLeaveHistoryByEmployee(Long employeeId) {
        System.out.println("Fetching leave history for employee ID: " + employeeId);
        List<LeaveRequest> leaves = leaveRequestRepository.findByEmployeeIdOrderByAppliedAtDesc(employeeId);
        System.out.println("Found " + leaves.size() + " leave requests for employee " + employeeId);
        return leaves;
    }

    @Override
    public List<LeaveRequest> getAllLeaveRequestsByManager(Long managerId) {
        List<LeaveRequest> leaves = leaveRequestRepository.findByManagerId(managerId);
        for (LeaveRequest leave : leaves) {
            leave.setEmployeeName(leave.getEmployee() != null ? leave.getEmployee().getFirstName() + " " + leave.getEmployee().getLastName() : null);
        }
        System.out.println("Manager " + managerId + " leave requests: " + leaves);
        return leaves;
    }

    @Override
    public List<LeaveRequest> getAllLeaveRequests() {
        return leaveRequestRepository.findAll();
    }

    @Override
    public LeaveRequest getLeaveRequestById(Long leaveRequestId) {
        return leaveRequestRepository.findById(leaveRequestId)
                .orElseThrow(() -> new ResourceNotFoundException("LeaveRequest", "id", leaveRequestId));
    }

    @Override
    public List<LeaveRequest> getLeaveLogsByManager(Long managerId) {
        return leaveRequestRepository.findByManagerId(managerId);
    }

    @Override
    public List<LeaveRequest> getLeaveRequestsByStatus(LeaveStatus status) {
        return leaveRequestRepository.findByStatus(status);
    }

    @Override
    public int getRemainingLeave(Long employeeId, String leaveType) {
        User employee = userRepository.findById(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", employeeId));
        return switch (leaveType.toUpperCase()) {
            case "SICK" -> employee.getSickLeaveBalance();
            case "CASUAL" -> employee.getCasualLeaveBalance();
            case "EARNED" -> employee.getEarnedLeaveBalance();
            default -> throw new BadRequestException("Invalid leave type");
        };
    }
} 