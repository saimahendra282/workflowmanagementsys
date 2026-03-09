package com.workflow.management.service;

import com.workflow.management.model.User;
import com.workflow.management.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UserService {
    
    @Autowired
    private UserRepository userRepository;
    
    public List<User> getAllUsers() {
        return userRepository.findAllActiveUsers();
    }
    
    public User getUserById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }
    
    public User getUserByUsername(String username) {
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }
    
    public List<User> getUsersByRole(String roleName) {
        try {
            com.workflow.management.model.Role.RoleName role = 
                com.workflow.management.model.Role.RoleName.valueOf(roleName.toUpperCase());
            return userRepository.findActiveUsersByRole(role);
        } catch (IllegalArgumentException e) {
            throw new RuntimeException("Invalid role name: " + roleName);
        }
    }
}