package com.leave.controller;

import com.leave.entity.User;
import com.leave.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import java.util.List;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "*", allowedHeaders = "*", methods = {RequestMethod.GET, RequestMethod.POST, RequestMethod.PUT, RequestMethod.DELETE, RequestMethod.OPTIONS})
public class UserController {

    private static final Logger logger = LoggerFactory.getLogger(UserController.class);

    @Autowired
    private UserService userService;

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

    // Test password endpoint
    @PostMapping("/test-password")
    public ResponseEntity<?> testPassword(@RequestBody User user) {
        try {
            logger.info("Testing password reception - Username: {}, Password: {}", 
                       user.getUsername(), 
                       user.getPassword() != null ? "RECEIVED (length: " + user.getPassword().length() + ")" : "NULL");
            return ResponseEntity.ok("Password test successful - Username: " + user.getUsername() + 
                                   ", Password received: " + (user.getPassword() != null));
        } catch (Exception e) {
            logger.error("Error in password test: {}", e.getMessage(), e);
            return ResponseEntity.badRequest().body("Error: " + e.getMessage());
        }
    }

    // Admin creates employee (assign under manager)
    @PostMapping("/employee")
    public ResponseEntity<?> createEmployee(@RequestBody User user, @RequestParam(required = false) String managerId) {
        try {
            logger.info("Creating employee with manager ID {}: {}", managerId, user);
            logger.info("User details - Username: {}, FirstName: {}, LastName: {}, Email: {}, Password: {}", 
                       user.getUsername(), user.getFirstName(), user.getLastName(), user.getEmail(), 
                       user.getPassword() != null ? "NOT NULL (length: " + user.getPassword().length() + ")" : "NULL");
            
            // Convert empty string to null
            Long managerIdLong = null;
            if (managerId != null && !managerId.trim().isEmpty()) {
                try {
                    managerIdLong = Long.parseLong(managerId);
                } catch (NumberFormatException e) {
                    return ResponseEntity.badRequest().body("Invalid manager ID format");
                }
            }
            
            User result = userService.createUser(user, managerIdLong);
            logger.info("Employee created successfully: {}", result.getId());
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            logger.error("Error creating employee: {}", e.getMessage(), e);
            return ResponseEntity.badRequest().body("Error creating employee: " + e.getMessage());
        }
    }

    // Admin creates manager
    @PostMapping("/manager")
    public ResponseEntity<?> createManager(@RequestBody User user) {
        try {
            logger.info("Creating manager: {}", user);
            logger.info("User details - Username: {}, FirstName: {}, LastName: {}, Email: {}, Password: {}", 
                       user.getUsername(), user.getFirstName(), user.getLastName(), user.getEmail(), 
                       user.getPassword() != null ? "NOT NULL (length: " + user.getPassword().length() + ")" : "NULL");
            
            User result = userService.createManager(user);
            logger.info("Manager created successfully: {}", result.getId());
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            logger.error("Error creating manager: {}", e.getMessage(), e);
            return ResponseEntity.badRequest().body("Error creating manager: " + e.getMessage());
        }
    }

    // Admin creates admin (for completeness)
    @PostMapping("/admin")
    public ResponseEntity<?> createAdmin(@RequestBody User user) {
        try {
            logger.info("Creating admin: {}", user);
            logger.info("User details - Username: {}, FirstName: {}, LastName: {}, Email: {}, Password: {}", 
                       user.getUsername(), user.getFirstName(), user.getLastName(), user.getEmail(), 
                       user.getPassword() != null ? "NOT NULL (length: " + user.getPassword().length() + ")" : "NULL");
            
            User result = userService.createAdmin(user);
            logger.info("Admin created successfully: {}", result.getId());
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            logger.error("Error creating admin: {}", e.getMessage(), e);
            return ResponseEntity.badRequest().body("Error creating admin: " + e.getMessage());
        }
    }

    // Login (normal, no Spring Security)
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestParam String username, @RequestParam String password) {
        try {
            logger.info("Login attempt for user: {}", username);
            User result = userService.login(username, password);
            logger.info("Login successful for user: {}", username);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            logger.error("Login failed for user {}: {}", username, e.getMessage(), e);
            return ResponseEntity.badRequest().body("Login failed: " + e.getMessage());
        }
    }

    // Get all users
    @GetMapping
    public ResponseEntity<?> getAllUsers() {
        try {
            List<User> result = userService.getAllUsers();
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            logger.error("Error fetching all users: {}", e.getMessage(), e);
            return ResponseEntity.badRequest().body("Error fetching users: " + e.getMessage());
        }
    }

    // Get all employees
    @GetMapping("/employees")
    public ResponseEntity<?> getAllEmployees() {
        try {
            List<User> result = userService.getAllEmployees();
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            logger.error("Error fetching employees: {}", e.getMessage(), e);
            return ResponseEntity.badRequest().body("Error fetching employees: " + e.getMessage());
        }
    }

    // Get all managers
    @GetMapping("/managers")
    public ResponseEntity<?> getAllManagers() {
        try {
            List<User> result = userService.getAllManagers();
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            logger.error("Error fetching managers: {}", e.getMessage(), e);
            return ResponseEntity.badRequest().body("Error fetching managers: " + e.getMessage());
        }
    }

    // Get employees by manager
    @GetMapping("/manager/{managerId}/employees")
    public ResponseEntity<?> getEmployeesByManager(@PathVariable Long managerId) {
        try {
            List<User> employees = userService.getEmployeesByManager(managerId);
            return ResponseEntity.ok(employees != null ? employees : new java.util.ArrayList<>());
        } catch (Exception e) {
            logger.error("Error fetching employees for manager {}: {}", managerId, e.getMessage(), e);
            return ResponseEntity.badRequest().body("Error fetching employees: " + e.getMessage());
        }
    }

    // Get user by id
    @GetMapping("/{id}")
    public ResponseEntity<?> getUserById(@PathVariable Long id) {
        try {
            User result = userService.getUserById(id);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            logger.error("Error fetching user {}: {}", id, e.getMessage(), e);
            return ResponseEntity.badRequest().body("Error fetching user: " + e.getMessage());
        }
    }

    // Update leave balance (admin only)
    @PutMapping("/{userId}/leave-balance")
    public ResponseEntity<?> updateLeaveBalance(@PathVariable Long userId,
                                   @RequestParam int sick,
                                   @RequestParam int casual,
                                   @RequestParam int earned) {
        try {
            logger.info("Updating leave balance for user {}: sick={}, casual={}, earned={}", userId, sick, casual, earned);
            userService.updateLeaveBalance(userId, sick, casual, earned);
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            logger.error("Error updating leave balance for user {}: {}", userId, e.getMessage(), e);
            return ResponseEntity.badRequest().body("Error updating leave balance: " + e.getMessage());
        }
    }

    // Reset all employees' leave balances (admin only)
    @PutMapping("/reset-leave-balances")
    public ResponseEntity<?> resetLeaveBalances() {
        try {
            logger.info("Resetting all leave balances");
            userService.resetLeaveBalances();
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            logger.error("Error resetting leave balances: {}", e.getMessage(), e);
            return ResponseEntity.badRequest().body("Error resetting leave balances: " + e.getMessage());
        }
    }
} 