import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Container, Row, Col, Card, Badge, Button, Spinner, Alert, 
  Modal, Form, ButtonGroup 
} from 'react-bootstrap';
import { tasksAPI, usersAPI } from '../services/api';
import authService from '../services/authService';
import { 
  formatDate, 
  getTaskStatusVariant, 
  getPriorityVariant, 
  isOverdue,
  getDaysUntilDeadline 
} from '../utils/helpers';

const TaskDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [task, setTask] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  
  // Modal states
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  
  // Form states
  const [statusData, setStatusData] = useState({ status: '', comments: '' });
  const [assignData, setAssignData] = useState({ userId: '', comments: '' });

  const currentUser = authService.getUser();

  useEffect(() => {
    fetchTaskDetails();
    if (authService.canManageTasks()) {
      fetchUsers();
    }
  }, [id]);

  const fetchTaskDetails = async () => {
    try {
      setLoading(true);
      const response = await tasksAPI.getTaskById(id);
      setTask(response.data);
    } catch (error) {
      setError('Failed to load task details');
      console.error('Task details error:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await usersAPI.getAllUsers();
      setUsers(response.data);
    } catch (error) {
      console.error('Users error:', error);
    }
  };

  const handleStatusUpdate = async () => {
    try {
      setActionLoading(true);
      await tasksAPI.updateTaskStatus(id, statusData);
      setShowStatusModal(false);
      setStatusData({ status: '', comments: '' });
      await fetchTaskDetails(); // Refresh task data
    } catch (error) {
      alert('Failed to update task status: ' + (error.response?.data?.message || error.message));
    } finally {
      setActionLoading(false);
    }
  };

  const handleTaskAssign = async () => {
    try {
      setActionLoading(true);
      await tasksAPI.assignTask({
        taskId: parseInt(id),
        userId: parseInt(assignData.userId),
        comments: assignData.comments
      });
      setShowAssignModal(false);
      setAssignData({ userId: '', comments: '' });
      await fetchTaskDetails(); // Refresh task data
    } catch (error) {
      alert('Failed to assign task: ' + (error.response?.data?.message || error.message));
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteTask = async () => {
    try {
      setActionLoading(true);
      await tasksAPI.deleteTask(id);
      setShowDeleteModal(false);
      navigate('/tasks');
    } catch (error) {
      alert('Failed to delete task: ' + (error.response?.data?.message || error.message));
    } finally {
      setActionLoading(false);
    }
  };

  const getAvailableStatusTransitions = () => {
    if (!task) return [];
    
    const transitions = [];
    const currentStatus = task.status;
    const isAssignedToMe = task.assignedToUsername === currentUser.username;
    const canManage = authService.canManageTasks();

    switch (currentStatus) {
      case 'ASSIGNED':
        if (isAssignedToMe) {
          transitions.push('IN_PROGRESS');
        }
        break;
      case 'IN_PROGRESS':
        if (isAssignedToMe) {
          transitions.push('REVIEW');
        }
        break;
      case 'REVIEW':
        if (canManage) {
          transitions.push('APPROVED', 'REJECTED');
        }
        break;
    }

    return transitions;
  };

  const canUpdateStatus = () => {
    return getAvailableStatusTransitions().length > 0;
  };

  const canAssignTask = () => {
    return authService.canManageTasks() && (!task?.assignedToUsername || task?.status === 'CREATED');
  };

  const canDeleteTask = () => {
    return authService.canManageTasks();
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

  if (error || !task) {
    return (
      <Container className="mt-4">
        <Alert variant="danger">
          <i className="fas fa-exclamation-circle"></i> {error || 'Task not found'}
        </Alert>
        <Button variant="outline-primary" onClick={() => navigate('/tasks')}>
          <i className="fas fa-arrow-left"></i> Back to Tasks
        </Button>
      </Container>
    );
  }

  const daysUntilDeadline = getDaysUntilDeadline(task.deadline);
  const taskIsOverdue = isOverdue(task.deadline);

  return (
    <Container fluid className="p-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <Button variant="outline-primary" onClick={() => navigate('/tasks')} className="me-3">
            <i className="fas fa-arrow-left"></i> Back to Tasks
          </Button>
          <span className="h4">Task Details</span>
        </div>
        
        <ButtonGroup>
          {canUpdateStatus() && (
            <Button variant="primary" onClick={() => setShowStatusModal(true)}>
              <i className="fas fa-edit"></i> Update Status
            </Button>
          )}
          
          {canAssignTask() && (
            <Button variant="info" onClick={() => setShowAssignModal(true)}>
              <i className="fas fa-user-plus"></i> Assign Task
            </Button>
          )}
          
          {canDeleteTask() && (
            <Button variant="danger" onClick={() => setShowDeleteModal(true)}>
              <i className="fas fa-trash"></i> Delete
            </Button>
          )}
        </ButtonGroup>
      </div>

      <Row className="g-4">
        {/* Main Task Information */}
        <Col lg={8}>
          <Card className="mb-4">
            <Card.Header className="bg-primary text-white">
              <h5 className="mb-0">
                <i className="fas fa-tasks"></i> {task.title}
              </h5>
            </Card.Header>
            <Card.Body>
              <div className="mb-4">
                <h6 className="text-muted mb-2">Description</h6>
                <p>{task.description || 'No description provided.'}</p>
              </div>
              
              <Row className="g-3">
                <Col md={6}>
                  <div className="d-flex align-items-center">
                    <strong className="me-2">Status:</strong>
                    <Badge bg={getTaskStatusVariant(task.status)} className="fs-6">
                      {task.status.replace('_', ' ')}
                    </Badge>
                  </div>
                </Col>
                
                <Col md={6}>
                  <div className="d-flex align-items-center">
                    <strong className="me-2">Priority:</strong>
                    <Badge bg={getPriorityVariant(task.priority)} className="fs-6">
                      <i className="fas fa-flag"></i> {task.priority}
                    </Badge>
                  </div>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Col>

        {/* Task Metadata */}
        <Col lg={4}>
          <Card className="mb-4">
            <Card.Header>
              <h6 className="mb-0">Task Information</h6>
            </Card.Header>
            <Card.Body>
              <div className="mb-3">
                <small className="text-muted d-block">Created By</small>
                <span>
                  <i className="fas fa-user text-primary"></i> {task.createdByUsername}
                </span>
              </div>
              
              <div className="mb-3">
                <small className="text-muted d-block">Assigned To</small>
                {task.assignedToUsername ? (
                  <span>
                    <i className="fas fa-user-check text-success"></i> {task.assignedToUsername}
                  </span>
                ) : (
                  <span className="text-muted">
                    <i className="fas fa-user-times"></i> Unassigned
                  </span>
                )}
              </div>
              
              <div className="mb-3">
                <small className="text-muted d-block">Created Date</small>
                <span>
                  <i className="fas fa-calendar-plus"></i> {formatDate(task.createdDate)}
                </span>
              </div>
              
              <div className="mb-3">
                <small className="text-muted d-block">Last Modified</small>
                <span>
                  <i className="fas fa-calendar-alt"></i> {formatDate(task.lastModifiedDate)}
                </span>
              </div>
              
              <div className="mb-3">
                <small className="text-muted d-block">Deadline</small>
                {task.deadline ? (
                  <span className={taskIsOverdue && !['APPROVED', 'REJECTED'].includes(task.status) ? 'text-danger' : ''}>
                    <i className={`fas ${taskIsOverdue ? 'fa-exclamation-triangle' : 'fa-calendar-check'}`}></i>
                    {' '} {formatDate(task.deadline)}
                    {daysUntilDeadline !== null && (
                      <small className={`d-block ${taskIsOverdue ? 'text-danger' : 'text-muted'}`}>
                        {taskIsOverdue 
                          ? `Overdue by ${Math.abs(daysUntilDeadline)} day(s)`
                          : daysUntilDeadline === 0 
                            ? 'Due today'
                            : `${daysUntilDeadline} day(s) remaining`
                        }
                      </small>
                    )}
                  </span>
                ) : (
                  <span className="text-muted">
                    <i className="fas fa-calendar-times"></i> No deadline set
                  </span>
                )}
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Status Update Modal */}
      <Modal show={showStatusModal} onHide={() => setShowStatusModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Update Task Status</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>New Status</Form.Label>
              <Form.Select
                value={statusData.status}
                onChange={(e) => setStatusData({...statusData, status: e.target.value})}
                required
              >
                <option value="">Select status...</option>
                {getAvailableStatusTransitions().map(status => (
                  <option key={status} value={status}>
                    {status.replace('_', ' ')}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Comments (Optional)</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={statusData.comments}
                onChange={(e) => setStatusData({...statusData, comments: e.target.value})}
                placeholder="Add any comments about this status change..."
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowStatusModal(false)}>
            Cancel
          </Button>
          <Button 
            variant="primary" 
            onClick={handleStatusUpdate}
            disabled={!statusData.status || actionLoading}
          >
            {actionLoading ? <Spinner animation="border" size="sm" /> : 'Update Status'}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Assign Task Modal */}
      <Modal show={showAssignModal} onHide={() => setShowAssignModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Assign Task</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Assign To</Form.Label>
              <Form.Select
                value={assignData.userId}
                onChange={(e) => setAssignData({...assignData, userId: e.target.value})}
                required
              >
                <option value="">Select user...</option>
                {users.map(user => (
                  <option key={user.id} value={user.id}>
                    {user.firstName} {user.lastName} ({user.username}) - {user.role.name}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Comments (Optional)</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={assignData.comments}
                onChange={(e) => setAssignData({...assignData, comments: e.target.value})}
                placeholder="Add any comments about this assignment..."
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowAssignModal(false)}>
            Cancel
          </Button>
          <Button 
            variant="primary" 
            onClick={handleTaskAssign}
            disabled={!assignData.userId || actionLoading}
          >
            {actionLoading ? <Spinner animation="border" size="sm" /> : 'Assign Task'}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Delete Task Modal */}
      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title className="text-danger">Delete Task</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Alert variant="warning">
            <i className="fas fa-exclamation-triangle"></i>
            <strong> Warning!</strong> This action cannot be undone. 
            Are you sure you want to delete this task?
          </Alert>
          <p><strong>Task:</strong> {task.title}</p>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
            Cancel
          </Button>
          <Button 
            variant="danger" 
            onClick={handleDeleteTask}
            disabled={actionLoading}
          >
            {actionLoading ? <Spinner animation="border" size="sm" /> : 'Delete Task'}
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default TaskDetails;