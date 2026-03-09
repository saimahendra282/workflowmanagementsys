package com.workflow.management.dto;

public class DashboardMetrics {
    
    private long totalTasks;
    private long createdTasks;
    private long assignedTasks;
    private long inProgressTasks;
    private long reviewTasks;
    private long approvedTasks;
    private long rejectedTasks;
    private long myAssignedTasks;
    private long myCreatedTasks;
    private long overdueTasks;
    
    // Default constructor
    public DashboardMetrics() {}
    
    // Constructor
    public DashboardMetrics(long totalTasks, long createdTasks, long assignedTasks, 
                           long inProgressTasks, long reviewTasks, long approvedTasks, 
                           long rejectedTasks, long myAssignedTasks, long myCreatedTasks, 
                           long overdueTasks) {
        this.totalTasks = totalTasks;
        this.createdTasks = createdTasks;
        this.assignedTasks = assignedTasks;
        this.inProgressTasks = inProgressTasks;
        this.reviewTasks = reviewTasks;
        this.approvedTasks = approvedTasks;
        this.rejectedTasks = rejectedTasks;
        this.myAssignedTasks = myAssignedTasks;
        this.myCreatedTasks = myCreatedTasks;
        this.overdueTasks = overdueTasks;
    }
    
    // Getters and Setters
    public long getTotalTasks() {
        return totalTasks;
    }
    
    public void setTotalTasks(long totalTasks) {
        this.totalTasks = totalTasks;
    }
    
    public long getCreatedTasks() {
        return createdTasks;
    }
    
    public void setCreatedTasks(long createdTasks) {
        this.createdTasks = createdTasks;
    }
    
    public long getAssignedTasks() {
        return assignedTasks;
    }
    
    public void setAssignedTasks(long assignedTasks) {
        this.assignedTasks = assignedTasks;
    }
    
    public long getInProgressTasks() {
        return inProgressTasks;
    }
    
    public void setInProgressTasks(long inProgressTasks) {
        this.inProgressTasks = inProgressTasks;
    }
    
    public long getReviewTasks() {
        return reviewTasks;
    }
    
    public void setReviewTasks(long reviewTasks) {
        this.reviewTasks = reviewTasks;
    }
    
    public long getApprovedTasks() {
        return approvedTasks;
    }
    
    public void setApprovedTasks(long approvedTasks) {
        this.approvedTasks = approvedTasks;
    }
    
    public long getRejectedTasks() {
        return rejectedTasks;
    }
    
    public void setRejectedTasks(long rejectedTasks) {
        this.rejectedTasks = rejectedTasks;
    }
    
    public long getMyAssignedTasks() {
        return myAssignedTasks;
    }
    
    public void setMyAssignedTasks(long myAssignedTasks) {
        this.myAssignedTasks = myAssignedTasks;
    }
    
    public long getMyCreatedTasks() {
        return myCreatedTasks;
    }
    
    public void setMyCreatedTasks(long myCreatedTasks) {
        this.myCreatedTasks = myCreatedTasks;
    }
    
    public long getOverdueTasks() {
        return overdueTasks;
    }
    
    public void setOverdueTasks(long overdueTasks) {
        this.overdueTasks = overdueTasks;
    }
}