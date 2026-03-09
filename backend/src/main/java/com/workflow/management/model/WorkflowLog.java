package com.workflow.management.model;

import jakarta.persistence.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;

@Entity
@Table(name = "workflow_logs")
@EntityListeners(AuditingEntityListener.class)
public class WorkflowLog {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "task_id")
    private Task task;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;
    
    @Enumerated(EnumType.STRING)
    private ActionType actionType;
    
    @Enumerated(EnumType.STRING)
    private Task.TaskStatus previousStatus;
    
    @Enumerated(EnumType.STRING)
    private Task.TaskStatus newStatus;
    
    @Column(length = 500)
    private String comments;
    
    @CreatedDate
    @Column(updatable = false)
    private LocalDateTime timestamp;
    
    public WorkflowLog() {}
    
    public WorkflowLog(Task task, User user, ActionType actionType, 
                      Task.TaskStatus previousStatus, Task.TaskStatus newStatus, String comments) {
        this.task = task;
        this.user = user;
        this.actionType = actionType;
        this.previousStatus = previousStatus;
        this.newStatus = newStatus;
        this.comments = comments;
    }
    
    // Getters and Setters
    public Long getId() {
        return id;
    }
    
    public void setId(Long id) {
        this.id = id;
    }
    
    public Task getTask() {
        return task;
    }
    
    public void setTask(Task task) {
        this.task = task;
    }
    
    public User getUser() {
        return user;
    }
    
    public void setUser(User user) {
        this.user = user;
    }
    
    public ActionType getActionType() {
        return actionType;
    }
    
    public void setActionType(ActionType actionType) {
        this.actionType = actionType;
    }
    
    public Task.TaskStatus getPreviousStatus() {
        return previousStatus;
    }
    
    public void setPreviousStatus(Task.TaskStatus previousStatus) {
        this.previousStatus = previousStatus;
    }
    
    public Task.TaskStatus getNewStatus() {
        return newStatus;
    }
    
    public void setNewStatus(Task.TaskStatus newStatus) {
        this.newStatus = newStatus;
    }
    
    public String getComments() {
        return comments;
    }
    
    public void setComments(String comments) {
        this.comments = comments;
    }
    
    public LocalDateTime getTimestamp() {
        return timestamp;
    }
    
    public void setTimestamp(LocalDateTime timestamp) {
        this.timestamp = timestamp;
    }
    
    public enum ActionType {
        CREATED,
        ASSIGNED,
        STATUS_CHANGED,
        APPROVED,
        REJECTED,
        COMMENTED
    }
}