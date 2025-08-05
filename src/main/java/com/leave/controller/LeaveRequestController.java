package com.leave.controller;

import com.leave.entity.LeaveRequest;
import com.leave.enums.LeaveStatus;
import com.leave.service.LeaveRequestService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import java.util.List;

@RestController
@RequestMapping("/api/leaves")
@CrossOrigin(origins = "*", allowedHeaders = "*", methods = {RequestMethod.GET, RequestMethod.POST, RequestMethod.PUT, RequestMethod.DELETE, RequestMethod.OPTIONS})
public class LeaveRequestController {

    private static final Logger logger = LoggerFactory.getLogger(LeaveRequestController.class);

    @Autowired
    private LeaveRequestService leaveRequestService;

    // Test endpoint to verify API is working
    @GetMapping("/test")
    public String test() {
        return "Leave API is working!";
    }

    // Debug endpoint to test data format
    @PostMapping("/debug")
    public ResponseEntity<?> debugData(@RequestBody Object data) {
        try {
            logger.info("Received debug data: {}", data);
            return ResponseEntity.ok("Data received successfully: " + data.toString());
        } catch (Exception e) {
            logger.error("Error in debug endpoint: {}", e.getMessage(), e);
            return ResponseEntity.badRequest().body("Error: " + e.getMessage());
        }
    }

    // Employee applies for leave
    @PostMapping("/apply/{employeeId}")
    public ResponseEntity<?> applyLeave(@PathVariable Long employeeId, @RequestBody LeaveRequest leaveRequest) {
        try {
            logger.info("Received leave application request for employee {}: {}", employeeId, leaveRequest);
            LeaveRequest result = leaveRequestService.applyLeave(employeeId, leaveRequest);
            logger.info("Leave application processed successfully: {}", result.getId());
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            logger.error("Error processing leave application for employee {}: {}", employeeId, e.getMessage(), e);
            return ResponseEntity.badRequest().body("Error processing leave application: " + e.getMessage());
        }
    }

    // Employee withdraws leave (before or after approval)
    @PutMapping("/withdraw/{employeeId}/{leaveRequestId}")
    public ResponseEntity<?> withdrawLeave(@PathVariable Long employeeId, @PathVariable Long leaveRequestId) {
        try {
            logger.info("Withdrawing leave request {} for employee {}", leaveRequestId, employeeId);
            LeaveRequest result = leaveRequestService.withdrawLeave(employeeId, leaveRequestId);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            logger.error("Error withdrawing leave request {} for employee {}: {}", leaveRequestId, employeeId, e.getMessage(), e);
            return ResponseEntity.badRequest().body("Error withdrawing leave request: " + e.getMessage());
        }
    }

    // Manager approves leave
    @PutMapping("/approve/{managerId}/{leaveRequestId}")
    public ResponseEntity<?> approveLeave(@PathVariable Long managerId, @PathVariable Long leaveRequestId, @RequestParam String comment) {
        try {
            logger.info("Approving leave request {} by manager {} with comment: {}", leaveRequestId, managerId, comment);
            LeaveRequest result = leaveRequestService.approveLeave(managerId, leaveRequestId, comment);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            logger.error("Error approving leave request {} by manager {}: {}", leaveRequestId, managerId, e.getMessage(), e);
            return ResponseEntity.badRequest().body("Error approving leave request: " + e.getMessage());
        }
    }

    // Manager rejects leave
    @PutMapping("/reject/{managerId}/{leaveRequestId}")
    public ResponseEntity<?> rejectLeave(@PathVariable Long managerId, @PathVariable Long leaveRequestId, @RequestParam String comment) {
        try {
            logger.info("Rejecting leave request {} by manager {} with comment: {}", leaveRequestId, managerId, comment);
            LeaveRequest result = leaveRequestService.rejectLeave(managerId, leaveRequestId, comment);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            logger.error("Error rejecting leave request {} by manager {}: {}", leaveRequestId, managerId, e.getMessage(), e);
            return ResponseEntity.badRequest().body("Error rejecting leave request: " + e.getMessage());
        }
    }

    // Employee checks leave history
    @GetMapping("/history/{employeeId}")
    public ResponseEntity<?> getLeaveHistoryByEmployee(@PathVariable Long employeeId) {
        try {
            List<LeaveRequest> result = leaveRequestService.getLeaveHistoryByEmployee(employeeId);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            logger.error("Error fetching leave history for employee {}: {}", employeeId, e.getMessage(), e);
            return ResponseEntity.badRequest().body("Error fetching leave history: " + e.getMessage());
        }
    }

    // Manager checks all leave requests of employees under them
    @GetMapping("/manager/{managerId}")
    public ResponseEntity<?> getAllLeaveRequestsByManager(@PathVariable Long managerId) {
        try {
            List<LeaveRequest> leaves = leaveRequestService.getAllLeaveRequestsByManager(managerId);
            return ResponseEntity.ok(leaves != null ? leaves : new java.util.ArrayList<>());
        } catch (Exception e) {
            logger.error("Error fetching leave requests for manager {}: {}", managerId, e.getMessage(), e);
            return ResponseEntity.badRequest().body("Error fetching leave requests: " + e.getMessage());
        }
    }

    // Manager checks leave logs
    @GetMapping("/logs/{managerId}")
    public ResponseEntity<?> getLeaveLogsByManager(@PathVariable Long managerId) {
        try {
            List<LeaveRequest> result = leaveRequestService.getLeaveLogsByManager(managerId);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            logger.error("Error fetching leave logs for manager {}: {}", managerId, e.getMessage(), e);
            return ResponseEntity.badRequest().body("Error fetching leave logs: " + e.getMessage());
        }
    }

    // Get all leave requests (admin)
    @GetMapping
    public ResponseEntity<?> getAllLeaveRequests() {
        try {
            List<LeaveRequest> result = leaveRequestService.getAllLeaveRequests();
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            logger.error("Error fetching all leave requests: {}", e.getMessage(), e);
            return ResponseEntity.badRequest().body("Error fetching leave requests: " + e.getMessage());
        }
    }

    // Get leave request by id
    @GetMapping("/{leaveRequestId}")
    public ResponseEntity<?> getLeaveRequestById(@PathVariable Long leaveRequestId) {
        try {
            LeaveRequest result = leaveRequestService.getLeaveRequestById(leaveRequestId);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            logger.error("Error fetching leave request {}: {}", leaveRequestId, e.getMessage(), e);
            return ResponseEntity.badRequest().body("Error fetching leave request: " + e.getMessage());
        }
    }

    // Get leave requests by status
    @GetMapping("/status/{status}")
    public ResponseEntity<?> getLeaveRequestsByStatus(@PathVariable LeaveStatus status) {
        try {
            List<LeaveRequest> result = leaveRequestService.getLeaveRequestsByStatus(status);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            logger.error("Error fetching leave requests by status {}: {}", status, e.getMessage(), e);
            return ResponseEntity.badRequest().body("Error fetching leave requests: " + e.getMessage());
        }
    }

    // Employee checks remaining leave
    @GetMapping("/remaining/{employeeId}/{leaveType}")
    public ResponseEntity<?> getRemainingLeave(@PathVariable Long employeeId, @PathVariable String leaveType) {
        try {
            int result = leaveRequestService.getRemainingLeave(employeeId, leaveType);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            logger.error("Error fetching remaining leave for employee {} type {}: {}", employeeId, leaveType, e.getMessage(), e);
            return ResponseEntity.badRequest().body("Error fetching remaining leave: " + e.getMessage());
        }
    }
} 