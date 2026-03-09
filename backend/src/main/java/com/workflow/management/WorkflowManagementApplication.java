package com.workflow.management;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

@SpringBootApplication
@EnableJpaAuditing
public class WorkflowManagementApplication {

	public static void main(String[] args) {
		SpringApplication.run(WorkflowManagementApplication.class, args);
	}

}