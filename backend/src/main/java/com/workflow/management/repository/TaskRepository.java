package com.workflow.management.repository;

import com.workflow.management.model.Task;
import com.workflow.management.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface TaskRepository extends JpaRepository<Task, Long> {
    
    List<Task> findByAssignedTo(User user);
    
    List<Task> findByCreatedBy(User user);
    
    List<Task> findByStatus(Task.TaskStatus status);
    
    List<Task> findByPriority(Task.Priority priority);
    
    List<Task> findByAssignedToAndStatus(User user, Task.TaskStatus status);
    
    @Query("SELECT t FROM Task t WHERE t.assignedTo = :user AND t.status IN :statuses")
    List<Task> findByAssignedToAndStatusIn(@Param("user") User user, @Param("statuses") List<Task.TaskStatus> statuses);
    
    @Query("SELECT t FROM Task t WHERE t.deadline < :deadline AND t.status NOT IN ('APPROVED', 'REJECTED')")
    List<Task> findOverdueTasks(@Param("deadline") LocalDateTime deadline);
    
    @Query("SELECT COUNT(t) FROM Task t WHERE t.status = :status")
    Long countByStatus(@Param("status") Task.TaskStatus status);
    
    @Query("SELECT COUNT(t) FROM Task t WHERE t.assignedTo = :user AND t.status = :status")
    Long countByAssignedToAndStatus(@Param("user") User user, @Param("status") Task.TaskStatus status);
    
    @Query("SELECT t FROM Task t WHERE t.status = 'REVIEW' ORDER BY t.createdDate ASC")
    List<Task> findTasksForReview();
    
    @Query("SELECT t FROM Task t WHERE t.deadline BETWEEN :startDate AND :endDate")
    List<Task> findTasksByDeadlineRange(@Param("startDate") LocalDateTime startDate, 
                                       @Param("endDate") LocalDateTime endDate);
}