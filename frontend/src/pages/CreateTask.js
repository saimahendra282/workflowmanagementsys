import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, Form, Button, Alert, Spinner } from 'react-bootstrap';
import { tasksAPI, usersAPI } from '../services/api';
import authService from '../services/authService';

const CreateTask = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'MEDIUM',
    deadline: '',
    assignedToId: ''
  });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await usersAPI.getAllUsers();
      setUsers(response.data);
    } catch (error) {
      console.error('Failed to fetch users:', error);
      setError('Failed to load users for assignment');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      // Prepare task data
      const taskData = {
        title: formData.title,
        description: formData.description,
        priority: formData.priority,
        deadline: formData.deadline ? new Date(formData.deadline).toISOString() : null,
        assignedToId: formData.assignedToId ? parseInt(formData.assignedToId) : null
      };

      const response = await tasksAPI.createTask(taskData);
      setSuccess('Task created successfully!');
      
      // Redirect to task details after a short delay
      setTimeout(() => {
        navigate(`/tasks/${response.data.id}`);
      }, 1500);
      
    } catch (error) {
      setError(
        error.response?.data?.message || 
        'Failed to create task. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate('/tasks');
  };

  // Format datetime for input (local datetime)
  const formatDateTimeLocal = (date) => {
    if (!date) return '';
    const d = new Date(date);
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 16);
  };

  // Check if user has permission to create tasks
  if (!authService.canManageTasks()) {
    return (
      <Container className="mt-4">
        <Alert variant="warning">
          <i className="fas fa-exclamation-triangle"></i> 
          You don't have permission to create tasks.
        </Alert>
        <Button variant="outline-primary" onClick={() => navigate('/tasks')}>
          <i className="fas fa-arrow-left"></i> Back to Tasks
        </Button>
      </Container>
    );
  }

  return (
    <Container fluid className="p-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <Button variant="outline-primary" onClick={handleCancel} className="me-3">
            <i className="fas fa-arrow-left"></i> Back to Tasks
          </Button>
          <span className="h4">Create New Task</span>
        </div>
      </div>

      <Row className="justify-content-center">
        <Col lg={8} xl={6}>
          <Card>
            <Card.Header className="bg-primary text-white">
              <h5 className="mb-0">
                <i className="fas fa-plus-circle"></i> New Task Details
              </h5>
            </Card.Header>
            
            <Card.Body className="p-4">
              {error && (
                <Alert variant="danger" className="mb-4">
                  <i className="fas fa-exclamation-circle"></i> {error}
                </Alert>
              )}
              
              {success && (
                <Alert variant="success" className="mb-4">
                  <i className="fas fa-check-circle"></i> {success}
                </Alert>
              )}

              <Form onSubmit={handleSubmit}>
                <Row className="g-3">
                  <Col md={12}>
                    <Form.Group>
                      <Form.Label className="fw-semibold">
                        Task Title <span className="text-danger">*</span>
                      </Form.Label>
                      <Form.Control
                        type="text"
                        name="title"
                        value={formData.title}
                        onChange={handleChange}
                        required
                        disabled={loading}
                        placeholder="Enter a descriptive title for the task"
                        maxLength={100}
                      />
                      <Form.Text className="text-muted">
                        {formData.title.length}/100 characters
                      </Form.Text>
                    </Form.Group>
                  </Col>
                  
                  <Col md={12}>
                    <Form.Group>
                      <Form.Label className="fw-semibold">Description</Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={4}
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        disabled={loading}
                        placeholder="Provide detailed information about the task requirements, goals, and any specific instructions..."
                        maxLength={1000}
                      />
                      <Form.Text className="text-muted">
                        {formData.description.length}/1000 characters
                      </Form.Text>
                    </Form.Group>
                  </Col>
                  
                  <Col md={6}>
                    <Form.Group>
                      <Form.Label className="fw-semibold">Priority</Form.Label>
                      <Form.Select
                        name="priority"
                        value={formData.priority}
                        onChange={handleChange}
                        disabled={loading}
                      >
                        <option value="LOW">Low</option>
                        <option value="MEDIUM">Medium</option>
                        <option value="HIGH">High</option>
                        <option value="URGENT">Urgent</option>
                      </Form.Select>
                    </Form.Group>
                  </Col>
                  
                  <Col md={6}>
                    <Form.Group>
                      <Form.Label className="fw-semibold">Deadline</Form.Label>
                      <Form.Control
                        type="datetime-local"
                        name="deadline"
                        value={formatDateTimeLocal(formData.deadline)}
                        onChange={handleChange}
                        disabled={loading}
                        min={formatDateTimeLocal(new Date())} // Prevent past dates
                      />
                      <Form.Text className="text-muted">
                        Optional - leave empty if no specific deadline
                      </Form.Text>
                    </Form.Group>
                  </Col>
                  
                  <Col md={12}>
                    <Form.Group>
                      <Form.Label className="fw-semibold">Assign To</Form.Label>
                      <Form.Select
                        name="assignedToId"
                        value={formData.assignedToId}
                        onChange={handleChange}
                        disabled={loading}
                      >
                        <option value="">Select user (optional)</option>
                        {users.map(user => (
                          <option key={user.id} value={user.id}>
                            {user.firstName} {user.lastName} ({user.username}) - {user.role?.name || 'No Role'}
                          </option>
                        ))}
                      </Form.Select>
                      <Form.Text className="text-muted">
                        You can assign the task immediately or leave it unassigned for later
                      </Form.Text>
                    </Form.Group>
                  </Col>
                </Row>
                
                <hr className="my-4" />
                
                <div className="d-flex gap-3 justify-content-end">
                  <Button 
                    variant="outline-secondary" 
                    onClick={handleCancel}
                    disabled={loading}
                  >
                    <i className="fas fa-times"></i> Cancel
                  </Button>
                  
                  <Button 
                    variant="primary" 
                    type="submit"
                    disabled={loading || !formData.title.trim()}
                  >
                    {loading ? (
                      <>
                        <Spinner animation="border" size="sm" className="me-2" />
                        Creating...
                      </>
                    ) : (
                      <>
                        <i className="fas fa-save"></i> Create Task
                      </>
                    )}
                  </Button>
                </div>
              </Form>
            </Card.Body>
          </Card>
          
          {/* Help Card */}
          <Card className="mt-4 border-info">
            <Card.Header className="bg-info text-white">
              <h6 className="mb-0">
                <i className="fas fa-info-circle"></i> Tips for Creating Effective Tasks
              </h6>
            </Card.Header>
            <Card.Body className="p-3">
              <ul className="mb-0 small">
                <li>Use clear, descriptive titles that explain what needs to be done</li>
                <li>Provide detailed descriptions with specific requirements and acceptance criteria</li>
                <li>Set realistic deadlines and appropriate priorities</li>
                <li>Assign tasks to team members with the right skills and availability</li>
                <li>Consider breaking down large tasks into smaller, manageable subtasks</li>
              </ul>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default CreateTask;