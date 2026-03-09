package com.workflow.management.service;

import com.workflow.management.dto.DashboardMetrics;
import com.workflow.management.model.Task;
import com.workflow.management.model.User;
import com.workflow.management.repository.TaskRepository;
import com.workflow.management.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
public class DashboardService {
    
    @Autowired
    private TaskRepository taskRepository;
    
    @Autowired
    private UserRepository userRepository;
    
    public DashboardMetrics getDashboardMetrics(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        long totalTasks = taskRepository.count();
        long createdTasks = taskRepository.countByStatus(Task.TaskStatus.CREATED);
        long assignedTasks = taskRepository.countByStatus(Task.TaskStatus.ASSIGNED);
        long inProgressTasks = taskRepository.countByStatus(Task.TaskStatus.IN_PROGRESS);
        long reviewTasks = taskRepository.countByStatus(Task.TaskStatus.REVIEW);
        long approvedTasks = taskRepository.countByStatus(Task.TaskStatus.APPROVED);
        long rejectedTasks = taskRepository.countByStatus(Task.TaskStatus.REJECTED);
        
        long myAssignedTasks = taskRepository.findByAssignedTo(user).size();
        long myCreatedTasks = taskRepository.findByCreatedBy(user).size();
        
        long overdueTasks = taskRepository.findOverdueTasks(LocalDateTime.now()).size();
        
        return new DashboardMetrics(
                totalTasks, createdTasks, assignedTasks, inProgressTasks,
                reviewTasks, approvedTasks, rejectedTasks, myAssignedTasks,
                myCreatedTasks, overdueTasks
        );
    }
}