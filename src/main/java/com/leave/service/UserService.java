package com.leave.service;

import com.leave.entity.User;
import com.leave.enums.UserRole;
import java.util.List;
import java.util.Optional;

public interface UserService {
    User createUser(User user, Long managerId);
    User createManager(User user);
    User createAdmin(User user);
    User getUserById(Long id);
    User getUserByUsername(String username);
    User getUserByEmail(String email);
    List<User> getAllEmployees();
    List<User> getAllManagers();
    List<User> getAllUsers();
    List<User> getEmployeesByManager(Long managerId);
    User login(String username, String password);
    void updateLeaveBalance(Long userId, int sick, int casual, int earned);
    void resetLeaveBalances();
} 