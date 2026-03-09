package com.workflow.management.dto;

import jakarta.validation.constraints.NotBlank;

public class TaskStatusUpdateRequest {
    
    @NotBlank
    private String status;
    
    private String comments;
    
    // Default constructor
    public TaskStatusUpdateRequest() {}
    
    // Constructor
    public TaskStatusUpdateRequest(String status, String comments) {
        this.status = status;
        this.comments = comments;
    }
    
    // Getters and Setters
    public String getStatus() {
        return status;
    }
    
    public void setStatus(String status) {
        this.status = status;
    }
    
    public String getComments() {
        return comments;
    }
    
    public void setComments(String comments) {
        this.comments = comments;
    }
}