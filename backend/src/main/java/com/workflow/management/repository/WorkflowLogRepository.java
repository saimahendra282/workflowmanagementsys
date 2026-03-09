package com.workflow.management.repository;

import com.workflow.management.model.Task;
import com.workflow.management.model.User;
import com.workflow.management.model.WorkflowLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface WorkflowLogRepository extends JpaRepository<WorkflowLog, Long> {
    
    List<WorkflowLog> findByTask(Task task);
    
    List<WorkflowLog> findByUser(User user);
    
    List<WorkflowLog> findByTaskOrderByTimestampDesc(Task task);
    
    List<WorkflowLog> findByActionType(WorkflowLog.ActionType actionType);
    
    @Query("SELECT w FROM WorkflowLog w WHERE w.task.id = :taskId ORDER BY w.timestamp DESC")
    List<WorkflowLog> findTaskHistory(@Param("taskId") Long taskId);
    
    @Query("SELECT w FROM WorkflowLog w WHERE w.timestamp BETWEEN :startDate AND :endDate ORDER BY w.timestamp DESC")
    List<WorkflowLog> findLogsByDateRange(@Param("startDate") LocalDateTime startDate, 
                                         @Param("endDate") LocalDateTime endDate);
    
    @Query("SELECT w FROM WorkflowLog w WHERE w.user = :user AND w.timestamp BETWEEN :startDate AND :endDate")
    List<WorkflowLog> findUserActivityInDateRange(@Param("user") User user, 
                                                 @Param("startDate") LocalDateTime startDate, 
                                                 @Param("endDate") LocalDateTime endDate);
}