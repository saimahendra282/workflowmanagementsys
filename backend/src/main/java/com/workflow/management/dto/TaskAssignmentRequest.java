package com.workflow.management.dto;

import jakarta.validation.constraints.NotNull;

public class TaskAssignmentRequest {
    
    @NotNull
    private Long taskId;
    
    @NotNull
    private Long userId;
    
    private String comments;
    
    // Default constructor
    public TaskAssignmentRequest() {}
    
    // Constructor
    public TaskAssignmentRequest(Long taskId, Long userId, String comments) {
        this.taskId = taskId;
        this.userId = userId;
        this.comments = comments;
    }
    
    // Getters and Setters
    public Long getTaskId() {
        return taskId;
    }
    
    public void setTaskId(Long taskId) {
        this.taskId = taskId;
    }
    
    public Long getUserId() {
        return userId;
    }
    
    public void setUserId(Long userId) {
        this.userId = userId;
    }
    
    public String getComments() {
        return comments;
    }
    
    public void setComments(String comments) {
        this.comments = comments;
    }
}