package com.workflow.management.service;

import com.workflow.management.dto.*;
import com.workflow.management.model.Task;
import com.workflow.management.model.User;
import com.workflow.management.model.WorkflowLog;
import com.workflow.management.repository.TaskRepository;
import com.workflow.management.repository.UserRepository;
import com.workflow.management.repository.WorkflowLogRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class TaskService {
    
    @Autowired
    private TaskRepository taskRepository;
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private WorkflowLogRepository workflowLogRepository;
    
    public TaskResponse createTask(TaskRequest taskRequest, String username) {
        User createdBy = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found: " + username));
        
        Task task = new Task(
                taskRequest.getTitle(),
                taskRequest.getDescription(),
                Task.Priority.valueOf(taskRequest.getPriority().toUpperCase()),
                taskRequest.getDeadline()
        );
        
        task.setCreatedBy(createdBy);
        
        if (taskRequest.getAssignedToId() != null) {
            User assignedTo = userRepository.findById(taskRequest.getAssignedToId())
                    .orElseThrow(() -> new RuntimeException("Assigned user not found"));
            task.setAssignedTo(assignedTo);
            task.setStatus(Task.TaskStatus.ASSIGNED);
        }
        
        task = taskRepository.save(task);
        
        // Create workflow log
        WorkflowLog log = new WorkflowLog(
                task, createdBy, WorkflowLog.ActionType.CREATED, 
                null, task.getStatus(), "Task created"
        );
        workflowLogRepository.save(log);
        
        return new TaskResponse(task);
    }
    
    public TaskResponse updateTask(Long taskId, TaskRequest taskRequest, String username) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new RuntimeException("Task not found"));
        
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        Task.TaskStatus previousStatus = task.getStatus();
        
        task.setTitle(taskRequest.getTitle());
        task.setDescription(taskRequest.getDescription());
        task.setPriority(Task.Priority.valueOf(taskRequest.getPriority().toUpperCase()));
        task.setDeadline(taskRequest.getDeadline());
        
        if (taskRequest.getAssignedToId() != null) {
            User assignedTo = userRepository.findById(taskRequest.getAssignedToId())
                    .orElseThrow(() -> new RuntimeException("Assigned user not found"));
            task.setAssignedTo(assignedTo);
            if (previousStatus == Task.TaskStatus.CREATED) {
                task.setStatus(Task.TaskStatus.ASSIGNED);
            }
        }
        
        task = taskRepository.save(task);
        
        // Create workflow log if status changed
        if (!previousStatus.equals(task.getStatus())) {
            WorkflowLog log = new WorkflowLog(
                    task, user, WorkflowLog.ActionType.STATUS_CHANGED,
                    previousStatus, task.getStatus(), "Task updated"
            );
            workflowLogRepository.save(log);
        }
        
        return new TaskResponse(task);
    }
    
    public TaskResponse updateTaskStatus(Long taskId, TaskStatusUpdateRequest request, String username) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new RuntimeException("Task not found"));
        
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        Task.TaskStatus previousStatus = task.getStatus();
        Task.TaskStatus newStatus = Task.TaskStatus.valueOf(request.getStatus().toUpperCase());
        
        if (!isValidStatusTransition(previousStatus, newStatus, user, task)) {
            throw new RuntimeException("Invalid status transition from " + previousStatus + " to " + newStatus);
        }
        
        task.setStatus(newStatus);
        task = taskRepository.save(task);
        
        WorkflowLog.ActionType actionType = getActionType(newStatus);
        
        WorkflowLog log = new WorkflowLog(
                task, user, actionType,
                previousStatus, newStatus, request.getComments()
        );
        workflowLogRepository.save(log);
        
        return new TaskResponse(task);
    }
    
    public TaskResponse assignTask(TaskAssignmentRequest request, String username) {
        Task task = taskRepository.findById(request.getTaskId())
                .orElseThrow(() -> new RuntimeException("Task not found"));
        
        User assignedBy = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        User assignedTo = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new RuntimeException("User to assign not found"));
        
        Task.TaskStatus previousStatus = task.getStatus();
        task.setAssignedTo(assignedTo);
        task.setStatus(Task.TaskStatus.ASSIGNED);
        
        task = taskRepository.save(task);
        
        WorkflowLog log = new WorkflowLog(
                task, assignedBy, WorkflowLog.ActionType.ASSIGNED,
                previousStatus, task.getStatus(), request.getComments()
        );
        workflowLogRepository.save(log);
        
        return new TaskResponse(task);
    }
    
    public List<TaskResponse> getAllTasks() {
        return taskRepository.findAll().stream()
                .map(TaskResponse::new)
                .collect(Collectors.toList());
    }
    
    public List<TaskResponse> getTasksByUser(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        return taskRepository.findByAssignedTo(user).stream()
                .map(TaskResponse::new)
                .collect(Collectors.toList());
    }
    
    public TaskResponse getTaskById(Long taskId) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new RuntimeException("Task not found"));
        
        return new TaskResponse(task);
    }
    
    public void deleteTask(Long taskId) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new RuntimeException("Task not found"));
        
        taskRepository.delete(task);
    }
    
    public List<TaskResponse> getTasksForReview() {
        return taskRepository.findTasksForReview().stream()
                .map(TaskResponse::new)
                .collect(Collectors.toList());
    }
    
    private boolean isValidStatusTransition(Task.TaskStatus from, Task.TaskStatus to, User user, Task task) {
        // Basic validation - can be extended based on business rules
        switch (to) {
            case IN_PROGRESS:
                return from == Task.TaskStatus.ASSIGNED && 
                       (task.getAssignedTo() != null && task.getAssignedTo().getId().equals(user.getId()));
            case REVIEW:
                return from == Task.TaskStatus.IN_PROGRESS && 
                       (task.getAssignedTo() != null && task.getAssignedTo().getId().equals(user.getId()));
            case APPROVED:
            case REJECTED:
                return from == Task.TaskStatus.REVIEW && 
                       (user.getRole().getName().name().equals("MANAGER") || user.getRole().getName().name().equals("ADMIN"));
            default:
                return true;
        }
    }
    
    private WorkflowLog.ActionType getActionType(Task.TaskStatus status) {
        switch (status) {
            case APPROVED:
                return WorkflowLog.ActionType.APPROVED;
            case REJECTED:
                return WorkflowLog.ActionType.REJECTED;
            default:
                return WorkflowLog.ActionType.STATUS_CHANGED;
        }
    }
}