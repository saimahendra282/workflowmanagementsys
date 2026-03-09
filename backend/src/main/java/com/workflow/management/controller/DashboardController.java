package com.workflow.management.controller;

import com.workflow.management.dto.DashboardMetrics;
import com.workflow.management.service.DashboardService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {
    
    @Autowired
    private DashboardService dashboardService;
    
    @GetMapping("/metrics")
    @PreAuthorize("hasRole('ADMIN') or hasRole('MANAGER') or hasRole('EMPLOYEE')")
    public ResponseEntity<DashboardMetrics> getDashboardMetrics(Authentication authentication) {
        DashboardMetrics metrics = dashboardService.getDashboardMetrics(authentication.getName());
        return ResponseEntity.ok(metrics);
    }
}