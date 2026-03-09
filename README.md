# Workflow Management System

A comprehensive Business Process Automation & Workflow Management System built with Spring Boot (Backend) and React.js (Frontend). This system provides task workflow management for teams with role-based access control, approval systems, and real-time tracking.

##  Features

### Core Functionality
- **User Authentication & Authorization** - JWT-based authentication with role-based access control
- **Task Management** - Create, assign, update, and track tasks with various statuses
- **Workflow System** - Structured workflow with approval processes
- **Dashboard Analytics** - Comprehensive metrics and progress tracking
- **Role-Based Access** - Admin, Manager, and Employee roles with different permissions

### Technical Features
- **Backend**: Spring Boot 3.x with Spring Security and JWT
- **Frontend**: React 18 with Bootstrap 5 for responsive UI
- **Database**: MySQL with JPA/Hibernate
- **API**: RESTful endpoints with proper error handling and validation
- **Authentication**: Secure JWT-based token authentication
- **Real-time Updates**: Dynamic status tracking and notifications

##  System Architecture

```mermaid
graph TB
    subgraph "Client Tier"
        A[React.js Frontend]
        B[Bootstrap UI Components]
        C[Axios HTTP Client]
    end
    
    subgraph "Application Tier"
        D[Spring Boot Backend]
        E[Spring Security + JWT]
        F[REST API Controllers]
        G[Business Services]
        H[JPA Repositories]
    end
    
    subgraph "Data Tier"
        I[MySQL Database]
        J[Users Table]
        K[Tasks Table]
        L[Workflow Logs Table]
        M[Roles Table]
    end
    
    A --> C
    C --> F
    F --> E
    E --> G
    G --> H
    H --> I
    
    I --> J
    I --> K
    I --> L
    I --> M
```

##  Database Schema

```mermaid
erDiagram
    ROLES {
        BIGINT id PK
        VARCHAR name UK
    }
    
    USERS {
        BIGINT id PK
        VARCHAR username UK
        VARCHAR email UK
        VARCHAR first_name
        VARCHAR last_name
        VARCHAR password
        BOOLEAN enabled
        BIGINT role_id FK
        TIMESTAMP created_date
        TIMESTAMP last_modified_date
    }
    
    TASKS {
        BIGINT id PK
        VARCHAR title
        VARCHAR description
        VARCHAR status
        VARCHAR priority
        TIMESTAMP deadline
        BIGINT created_by FK
        BIGINT assigned_to FK
        TIMESTAMP created_date
        TIMESTAMP last_modified_date
    }
    
    WORKFLOW_LOGS {
        BIGINT id PK
        BIGINT task_id FK
        BIGINT user_id FK
        VARCHAR action_type
        VARCHAR previous_status
        VARCHAR new_status
        VARCHAR comments
        TIMESTAMP timestamp
    }
    
    ROLES ||--o{ USERS : has
    USERS ||--o{ TASKS : creates
    USERS ||--o{ TASKS : assigned_to
    TASKS ||--o{ WORKFLOW_LOGS : tracks
    USERS ||--o{ WORKFLOW_LOGS : performs
```

##  Workflow Process

```mermaid
stateDiagram-v2
    [*] --> CREATED : Task Created
    CREATED --> ASSIGNED : Assign to User
    ASSIGNED --> IN_PROGRESS : User Starts Task
    IN_PROGRESS --> REVIEW : Mark for Review
    REVIEW --> APPROVED : Manager Approves
    REVIEW --> REJECTED : Manager Rejects
    APPROVED --> [*]
    REJECTED --> ASSIGNED : Reassign
    
    note right of CREATED
        Admin/Manager creates task
    end note
    
    note right of ASSIGNED
        Task assigned to employee
    end note
    
    note right of IN_PROGRESS
        Employee working on task
    end note
    
    note right of REVIEW
        Ready for manager review
    end note
```

##  User Roles & Permissions

```mermaid
graph TD
    A[Admin] --> B[All Permissions]
    A --> C[User Management]
    A --> D[System Configuration]
    
    E[Manager] --> F[Task Management]
    E --> G[Task Assignment]
    E --> H[Task Approval/Rejection]
    E --> I[Team Overview]
    
    J[Employee] --> K[View Assigned Tasks]
    J --> L[Update Task Status]
    J --> M[Submit for Review]
    J --> N[View Dashboard]
    
    style A fill:#ff6b6b
    style E fill:#4ecdc4
    style J fill:#45b7d1
```

##  Project Structure

```
workflow-management-system/
├── backend/                          # Spring Boot Backend
│   ├── src/main/java/com/workflow/management/
│   │   ├── controller/              # REST Controllers
│   │   │   ├── AuthController.java
│   │   │   ├── TaskController.java
│   │   │   ├── DashboardController.java
│   │   │   └── UserController.java
│   │   ├── service/                 # Business Logic
│   │   │   ├── AuthService.java
│   │   │   ├── TaskService.java
│   │   │   ├── DashboardService.java
│   │   │   └── UserService.java
│   │   ├── repository/              # Data Access Layer
│   │   │   ├── UserRepository.java
│   │   │   ├── TaskRepository.java
│   │   │   ├── RoleRepository.java
│   │   │   └── WorkflowLogRepository.java
│   │   ├── model/                   # Entity Models
│   │   │   ├── User.java
│   │   │   ├── Task.java
│   │   │   ├── Role.java
│   │   │   └── WorkflowLog.java
│   │   ├── dto/                     # Data Transfer Objects
│   │   ├── security/                # Security Configuration
│   │   ├── config/                  # Application Configuration
│   │   └── util/                    # Utility Classes
│   ├── src/main/resources/
│   │   └── application.properties
│   └── pom.xml                      # Maven Dependencies
├── frontend/                         # React.js Frontend
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/              # Reusable Components
│   │   │   └── Navigation.js
│   │   ├── pages/                   # Page Components
│   │   │   ├── Login.js
│   │   │   ├── Dashboard.js
│   │   │   ├── TaskList.js
│   │   │   ├── TaskDetails.js
│   │   │   └── CreateTask.js
│   │   ├── services/                # API Services
│   │   │   ├── api.js
│   │   │   └── authService.js
│   │   ├── utils/                   # Utility Functions
│   │   │   └── helpers.js
│   │   ├── App.js                   # Main App Component
│   │   ├── App.css                  # Styling
│   │   └── index.js                 # Entry Point
│   └── package.json                 # npm Dependencies
├── database/
│   └── schema.sql                   # Database Setup Script
└── README.md                        # This file
```

##  Setup Instructions

### Prerequisites

- **Java 17** or higher
- **Node.js 16** or higher
- **MySQL 8.0** or higher
- **Maven 3.6** or higher
- **Git**

### 1. Clone the Repository

```bash
git clone <repository-url>
cd workflow-management-system
```

### 2. Database Setup

1. **Create MySQL Database:**
```sql
CREATE DATABASE workflow_management;
```

2. **Run the Schema Script:**
```bash
mysql -u root -p workflow_management < database/schema.sql
```

3. **Verify Database Setup:**
The script creates tables and inserts sample data including demo users:
- **Admin**: username: `admin`, password: `admin123`
- **Manager**: username: `manager`, password: `manager123`
- **Employee**: username: `employee`, password: `employee123`

### 3. Backend Setup (Spring Boot)

1. **Navigate to Backend Directory:**
```bash
cd backend
```

2. **Update Database Configuration:**
Edit `src/main/resources/application.properties`:
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/workflow_management?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true
spring.datasource.username=root
spring.datasource.password=your_mysql_password
```

3. **Build and Run Backend:**
```bash
# Clean and install dependencies
mvn clean install

# Run the application
mvn spring-boot:run
```

The backend will start on `http://localhost:8080`

4. **Verify Backend:**
- API Documentation: `http://localhost:8080/api`
- Health Check: `http://localhost:8080/api/auth/signin`

### 4. Frontend Setup (React)

1. **Navigate to Frontend Directory:**
```bash
cd frontend
```

2. **Install Dependencies:**
```bash
npm install
```

3. **Start Development Server:**
```bash
npm start
```

The frontend will start on `http://localhost:3000`

### 5. Application Access

1. **Open Browser:** Navigate to `http://localhost:3000`
2. **Login:** Use one of the demo accounts:
   - **Admin Access**: admin / admin123
   - **Manager Access**: manager / manager123  
   - **Employee Access**: employee / employee123

##  API Endpoints

### Authentication
- `POST /api/auth/signin` - User login
- `POST /api/auth/signup` - User registration

### Tasks
- `GET /api/tasks` - Get all tasks
- `GET /api/tasks/{id}` - Get task by ID
- `GET /api/tasks/my-tasks` - Get current user's assigned tasks
- `GET /api/tasks/review` - Get tasks pending review (Manager/Admin)
- `POST /api/tasks` - Create new task
- `PUT /api/tasks/{id}` - Update task
- `PUT /api/tasks/{id}/status` - Update task status
- `POST /api/tasks/assign` - Assign task to user
- `DELETE /api/tasks/{id}` - Delete task

### Users
- `GET /api/users` - Get all users (Manager/Admin)
- `GET /api/users/me` - Get current user info
- `GET /api/users/role/{roleName}` - Get users by role

### Dashboard
- `GET /api/dashboard/metrics` - Get dashboard metrics

##  Deployment Options

### Option 1: Traditional Deployment

#### Backend (Tomcat)
```bash
# Build WAR file
mvn clean package

# Deploy to Tomcat
cp target/management-system-1.0.0.war $TOMCAT_HOME/webapps/
```

#### Frontend (Nginx)
```bash
# Build production bundle
npm run build

# Deploy to web server
cp -r build/* /var/www/html/
```

### Option 2: Docker Deployment

1. **Backend Dockerfile:**
```dockerfile
FROM openjdk:17-jdk-slim
COPY target/management-system-1.0.0.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java","-jar","/app.jar"]
```

2. **Frontend Dockerfile:**
```dockerfile
FROM node:16-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/build /usr/share/nginx/html
EXPOSE 80
```

3. **Docker Compose:**
```yaml
version: '3.8'
services:
  db:
    image: mysql:8.0
    environment:
      MYSQL_DATABASE: workflow_management
      MYSQL_ROOT_PASSWORD: password
    ports:
      - "3306:3306"
      
  backend:
    build: ./backend
    ports:
      - "8080:8080"
    depends_on:
      - db
      
  frontend:
    build: ./frontend
    ports:
      - "80:80"
    depends_on:
      - backend
```

##  Testing

### Backend Testing
```bash
cd backend
mvn test
```

### Frontend Testing
```bash
cd frontend
npm test
```

##  Security Features

- **JWT Authentication** - Secure token-based authentication
- **Password Encryption** - BCrypt password hashing
- **Role-Based Access Control** - Granular permissions system
- **Input Validation** - Server-side validation for all inputs
- **CORS Configuration** - Proper cross-origin resource sharing
- **SQL Injection Prevention** - JPA/Hibernate parameterized queries

##  Performance Considerations

- **Database Indexing** - Optimized queries with proper indexes
- **Connection Pooling** - Efficient database connection management
- **Lazy Loading** - JPA lazy loading for related entities
- **Pagination** - Large dataset handling with pagination
- **Caching** - Session management and static resource caching

##  Production Considerations

1. **Environment Configuration:**
   - Use environment-specific configuration files
   - Secure sensitive information (passwords, JWT secrets)
   - Configure proper logging levels

2. **Database:**
   - Set up database backups
   - Implement connection pooling
   - Monitor query performance

3. **Security:**
   - Use HTTPS in production
   - Implement rate limiting
   - Regular security updates

4. **Monitoring:**
   - Application health monitoring
   - Error tracking and logging
   - Performance metrics

