import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Badge, Button, Spinner, Alert, Form, InputGroup } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { tasksAPI } from '../services/api';
import authService from '../services/authService';
import { 
  formatDate, 
  formatDateShort, 
  getTaskStatusVariant, 
  getPriorityVariant, 
  isOverdue,
  truncateText 
} from '../utils/helpers';

const TaskList = () => {
  const [tasks, setTasks] = useState([]);
  const [filteredTasks, setFilteredTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    priority: '',
    assignee: 'all'
  });

  useEffect(() => {
    fetchTasks();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [tasks, filters]);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      let response;
      
      if (authService.canManageTasks()) {
        response = await tasksAPI.getAllTasks();
      } else {
        response = await tasksAPI.getMyTasks();
      }
      
      setTasks(response.data);
    } catch (error) {
      setError('Failed to load tasks');
      console.error('Tasks error:', error);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...tasks];

    // Search filter
    if (filters.search) {
      filtered = filtered.filter(task => 
        task.title.toLowerCase().includes(filters.search.toLowerCase()) ||
        task.description?.toLowerCase().includes(filters.search.toLowerCase())
      );
    }

    // Status filter
    if (filters.status) {
      filtered = filtered.filter(task => task.status === filters.status);
    }

    // Priority filter
    if (filters.priority) {
      filtered = filtered.filter(task => task.priority === filters.priority);
    }

    // Assignee filter
    if (filters.assignee !== 'all') {
      const currentUser = authService.getUser();
      if (filters.assignee === 'me') {
        filtered = filtered.filter(task => task.assignedToUsername === currentUser.username);
      } else if (filters.assignee === 'created_by_me') {
        filtered = filtered.filter(task => task.createdByUsername === currentUser.username);
      }
    }

    setFilteredTasks(filtered);
  };

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const clearFilters = () => {
    setFilters({
      search: '',
      status: '',
      priority: '',
      assignee: 'all'
    });
  };

  if (loading) {
    return (
      <Container className="d-flex justify-content-center align-items-center" style={{ height: '50vh' }}>
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="mt-4">
        <Alert variant="danger">
          <i className="fas fa-exclamation-circle"></i> {error}
        </Alert>
      </Container>
    );
  }

  return (
    <Container fluid className="p-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2>Tasks</h2>
          <p className="text-muted">Manage and track your workflow tasks</p>
        </div>
        
        {authService.canManageTasks() && (
          <Link to="/tasks/create" className="btn btn-primary">
            <i className="fas fa-plus"></i> Create Task
          </Link>
        )}
      </div>

      {/* Filters */}
      <Card className="mb-4">
        <Card.Body>
          <Row className="g-3">
            <Col md={3}>
              <InputGroup>
                <InputGroup.Text>
                  <i className="fas fa-search"></i>
                </InputGroup.Text>
                <Form.Control
                  type="text"
                  placeholder="Search tasks..."
                  value={filters.search}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                />
              </InputGroup>
            </Col>
            
            <Col md={2}>
              <Form.Select
                value={filters.status}
                onChange={(e) => handleFilterChange('status', e.target.value)}
              >
                <option value="">All Status</option>
                <option value="CREATED">Created</option>
                <option value="ASSIGNED">Assigned</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="REVIEW">Review</option>
                <option value="APPROVED">Approved</option>
                <option value="REJECTED">Rejected</option>
              </Form.Select>
            </Col>
            
            <Col md={2}>
              <Form.Select
                value={filters.priority}
                onChange={(e) => handleFilterChange('priority', e.target.value)}
              >
                <option value="">All Priority</option>
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="URGENT">Urgent</option>
              </Form.Select>
            </Col>
            
            <Col md={2}>
              <Form.Select
                value={filters.assignee}
                onChange={(e) => handleFilterChange('assignee', e.target.value)}
              >
                <option value="all">All Tasks</option>
                <option value="me">Assigned to Me</option>
                <option value="created_by_me">Created by Me</option>
              </Form.Select>
            </Col>
            
            <Col md={3}>
              <div className="d-flex gap-2">
                <Button variant="outline-secondary" onClick={clearFilters}>
                  <i className="fas fa-times"></i> Clear
                </Button>
                <span className="align-self-center text-muted">
                  {filteredTasks.length} of {tasks.length} tasks
                </span>
              </div>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Tasks Table */}
      <Card>
        <Card.Body className="p-0">
          {filteredTasks.length === 0 ? (
            <div className="text-center py-5">
              <i className="fas fa-tasks fa-3x text-muted mb-3"></i>
              <p className="text-muted">No tasks found matching your criteria.</p>
              {authService.canManageTasks() && (
                <Link to="/tasks/create" className="btn btn-primary">
                  Create First Task
                </Link>
              )}
            </div>
          ) : (
            <div className="table-responsive">
              <Table hover className="mb-0">
                <thead>
                  <tr>
                    <th>Task</th>
                    <th>Status</th>
                    <th>Priority</th>
                    <th>Assigned To</th>
                    <th>Created By</th>
                    <th>Deadline</th>
                    <th>Created</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTasks.map((task) => (
                    <tr 
                      key={task.id} 
                      className={isOverdue(task.deadline) && 
                        !['APPROVED', 'REJECTED'].includes(task.status) ? 'table-warning' : ''}
                    >
                      <td>
                        <div>
                          <Link to={`/tasks/${task.id}`} className="text-decoration-none fw-medium">
                            {task.title}
                          </Link>
                          {task.description && (
                            <div className="text-muted small">
                              {truncateText(task.description, 80)}
                            </div>
                          )}
                        </div>
                      </td>
                      <td>
                        <Badge bg={getTaskStatusVariant(task.status)}>
                          {task.status.replace('_', ' ')}
                        </Badge>
                      </td>
                      <td>
                        <Badge bg={getPriorityVariant(task.priority)}>
                          {task.priority}
                        </Badge>
                      </td>
                      <td>
                        {task.assignedToUsername ? (
                          <span className="text-primary">
                            <i className="fas fa-user"></i> {task.assignedToUsername}
                          </span>
                        ) : (
                          <span className="text-muted">Unassigned</span>
                        )}
                      </td>
                      <td>
                        <span className="text-muted">
                          <i className="fas fa-user-plus"></i> {task.createdByUsername}
                        </span>
                      </td>
                      <td>
                        {task.deadline ? (
                          <span className={isOverdue(task.deadline) && 
                            !['APPROVED', 'REJECTED'].includes(task.status) ? 'text-danger' : ''}>
                            {isOverdue(task.deadline) && 
                              !['APPROVED', 'REJECTED'].includes(task.status) && 
                              <i className="fas fa-exclamation-triangle me-1"></i>
                            }
                            {formatDateShort(task.deadline)}
                          </span>
                        ) : (
                          <span className="text-muted">No deadline</span>
                        )}
                      </td>
                      <td className="text-muted small">
                        {formatDateShort(task.createdDate)}
                      </td>
                      <td>
                        <Link 
                          to={`/tasks/${task.id}`} 
                          className="btn btn-outline-primary btn-sm"
                          title="View Details"
                        >
                          <i className="fas fa-eye"></i>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
};

export default TaskList;