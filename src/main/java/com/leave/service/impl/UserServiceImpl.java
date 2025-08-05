package com.leave.service.impl;

import com.leave.entity.User;
import com.leave.enums.UserRole;
import com.leave.exception.BadRequestException;
import com.leave.exception.ResourceNotFoundException;
import com.leave.repository.UserRepository;
import com.leave.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
public class UserServiceImpl implements UserService {

    @Autowired
    private UserRepository userRepository;

    @Override
    @Transactional
    public User createUser(User user, Long managerId) {
        System.out.println("Creating user with data: " + user);
        System.out.println("Manager ID: " + managerId);
        System.out.println("Received password: " + user.getPassword());
        
        
        if (user.getUsername() == null || user.getUsername().trim().isEmpty()) {
            throw new BadRequestException("Username cannot be null or empty");
        }
        if (user.getPassword() == null || user.getPassword().trim().isEmpty()) {
            throw new BadRequestException("Password cannot be null or empty");
        }
        if (user.getFirstName() == null || user.getFirstName().trim().isEmpty()) {
            throw new BadRequestException("First name cannot be null or empty");
        }
        if (user.getLastName() == null || user.getLastName().trim().isEmpty()) {
            throw new BadRequestException("Last name cannot be null or empty");
        }
        if (user.getEmail() == null || user.getEmail().trim().isEmpty()) {
            throw new BadRequestException("Email cannot be null or empty");
        }
        
        if (userRepository.existsByUsername(user.getUsername())) {
            throw new BadRequestException("Username already exists");
        }
        if (userRepository.existsByEmail(user.getEmail())) {
            throw new BadRequestException("Email already exists");
        }
        if (managerId != null) {
            User manager = userRepository.findById(managerId)
                    .orElseThrow(() -> new ResourceNotFoundException("Manager", "id", managerId));
            if (manager.getRole() != UserRole.MANAGER) {
                throw new BadRequestException("Assigned manager is not a MANAGER");
            }
            user.setManager(manager);
        }
        user.setRole(UserRole.EMPLOYEE);
        
        System.out.println("Saving user: " + user);
        User savedUser = userRepository.save(user);
        System.out.println("User saved successfully with ID: " + savedUser.getId());
        return savedUser;
    }

    @Override
    @Transactional
    public User createManager(User user) {
        System.out.println("Creating manager with data: " + user);
        System.out.println("Received password: " + user.getPassword());
        
        
        if (user.getUsername() == null || user.getUsername().trim().isEmpty()) {
            throw new BadRequestException("Username cannot be null or empty");
        }
        if (user.getPassword() == null || user.getPassword().trim().isEmpty()) {
            throw new BadRequestException("Password cannot be null or empty");
        }
        if (user.getFirstName() == null || user.getFirstName().trim().isEmpty()) {
            throw new BadRequestException("First name cannot be null or empty");
        }
        if (user.getLastName() == null || user.getLastName().trim().isEmpty()) {
            throw new BadRequestException("Last name cannot be null or empty");
        }
        if (user.getEmail() == null || user.getEmail().trim().isEmpty()) {
            throw new BadRequestException("Email cannot be null or empty");
        }
        
        if (userRepository.existsByUsername(user.getUsername())) {
            throw new BadRequestException("Username already exists");
        }
        if (userRepository.existsByEmail(user.getEmail())) {
            throw new BadRequestException("Email already exists");
        }
        user.setRole(UserRole.MANAGER);
        
        System.out.println("Saving manager: " + user);
        User savedManager = userRepository.save(user);
        System.out.println("Manager saved successfully with ID: " + savedManager.getId());
        return savedManager;
    }

    @Override
    @Transactional
    public User createAdmin(User user) {
        System.out.println("Creating admin with data: " + user);
        System.out.println("Received password: " + user.getPassword());
        
        // Validate required fields
        if (user.getUsername() == null || user.getUsername().trim().isEmpty()) {
            throw new BadRequestException("Username cannot be null or empty");
        }
        if (user.getPassword() == null || user.getPassword().trim().isEmpty()) {
            throw new BadRequestException("Password cannot be null or empty");
        }
        if (user.getFirstName() == null || user.getFirstName().trim().isEmpty()) {
            throw new BadRequestException("First name cannot be null or empty");
        }
        if (user.getLastName() == null || user.getLastName().trim().isEmpty()) {
            throw new BadRequestException("Last name cannot be null or empty");
        }
        if (user.getEmail() == null || user.getEmail().trim().isEmpty()) {
            throw new BadRequestException("Email cannot be null or empty");
        }
        
        if (userRepository.existsByUsername(user.getUsername())) {
            throw new BadRequestException("Username already exists");
        }
        if (userRepository.existsByEmail(user.getEmail())) {
            throw new BadRequestException("Email already exists");
        }
        user.setRole(UserRole.ADMIN);
        
        System.out.println("Saving admin: " + user);
        User savedAdmin = userRepository.save(user);
        System.out.println("Admin saved successfully with ID: " + savedAdmin.getId());
        return savedAdmin;
    }

    @Override
    public User getUserById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", id));
    }

    @Override
    public User getUserByUsername(String username) {
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User", "username", username));
    }

    @Override
    public User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));
    }

    @Override
    public List<User> getAllEmployees() {
        return userRepository.findAllEmployees();
    }

    @Override
    public List<User> getAllManagers() {
        return userRepository.findAllManagers();
    }

    @Override
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    @Override
    public List<User> getEmployeesByManager(Long managerId) {
        List<User> employees = userRepository.findEmployeesByManagerId(managerId);
        System.out.println("Manager " + managerId + " has employees: " + employees);
        return employees;
    }

    @Override
    public User login(String username, String password) {
        System.out.println("Login attempt - Username: " + username + ", Password: " + password);
        
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> {
                    System.out.println("User not found: " + username);
                    return new BadRequestException("Invalid username or password");
                });
        
        System.out.println("User found: " + user.getUsername() + ", Stored password: " + user.getPassword());
        
        if (!user.getPassword().equals(password)) {
            System.out.println("Password mismatch - Expected: " + user.getPassword() + ", Received: " + password);
            throw new BadRequestException("Invalid username or password");
        }
        
        System.out.println("Login successful for user: " + username);
        return user;
    }

    @Override
    @Transactional
    public void updateLeaveBalance(Long userId, int sick, int casual, int earned) {
        User user = getUserById(userId);
        user.setSickLeaveBalance(sick);
        user.setCasualLeaveBalance(casual);
        user.setEarnedLeaveBalance(earned);
        userRepository.save(user);
    }

    @Override
    @Transactional
    public void resetLeaveBalances() {
        List<User> employees = userRepository.findAllEmployees();
        for (User user : employees) {
            user.setSickLeaveBalance(15);
            user.setCasualLeaveBalance(15);
            user.setEarnedLeaveBalance(15);
        }
        userRepository.saveAll(employees);
    }
} 