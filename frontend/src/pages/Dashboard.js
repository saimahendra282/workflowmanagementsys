import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Spinner, Alert } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { dashboardAPI, tasksAPI } from '../services/api';
import authService from '../services/authService';
import { formatDate, getTaskStatusVariant, getPriorityVariant } from '../utils/helpers';

const Dashboard = () => {
  const [metrics, setMetrics] = useState(null);
  const [recentTasks, setRecentTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const user = authService.getUser();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [metricsResponse, tasksResponse] = await Promise.all([
        dashboardAPI.getMetrics(),
        tasksAPI.getMyTasks()
      ]);
      
      setMetrics(metricsResponse.data);
      setRecentTasks(tasksResponse.data.slice(0, 5)); // Show only recent 5 tasks
    } catch (error) {
      setError('Failed to load dashboard data');
      console.error('Dashboard error:', error);
    } finally {
      setLoading(false);
    }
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
          <h2>Dashboard</h2>
          <p className="text-muted">Welcome back, {user?.firstName}!</p>
        </div>
      </div>

      {/* Metrics Cards */}
      <Row className="g-4 mb-4">
        <Col md={3}>
          <Card className="metric-card h-100 border-primary">
            <Card.Body className="text-center">
              <i className="fas fa-tasks fa-2x text-primary mb-3"></i>
              <h3 className="text-primary">{metrics?.totalTasks || 0}</h3>
              <p className="mb-0">Total Tasks</p>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={3}>
          <Card className="metric-card h-100 border-warning">
            <Card.Body className="text-center">
              <i className="fas fa-clock fa-2x text-warning mb-3"></i>
              <h3 className="text-warning">{metrics?.inProgressTasks || 0}</h3>
              <p className="mb-0">In Progress</p>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={3}>
          <Card className="metric-card h-100 border-info">
            <Card.Body className="text-center">
              <i className="fas fa-eye fa-2x text-info mb-3"></i>
              <h3 className="text-info">{metrics?.reviewTasks || 0}</h3>
              <p className="mb-0">In Review</p>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={3}>
          <Card className="metric-card h-100 border-success">
            <Card.Body className="text-center">
              <i className="fas fa-check-circle fa-2x text-success mb-3"></i>
              <h3 className="text-success">{metrics?.approvedTasks || 0}</h3>
              <p className="mb-0">Completed</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Personal Stats */}
      <Row className="g-4 mb-4">
        <Col md={4}>
          <Card className="border-0 shadow-sm">
            <Card.Body>
              <div className="d-flex align-items-center">
                <div className="bg-primary rounded-circle p-3 me-3">
                  <i className="fas fa-user-check text-white"></i>
                </div>
                <div>
                  <h4 className="mb-0">{metrics?.myAssignedTasks || 0}</h4>
                  <small className="text-muted">My Assigned Tasks</small>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={4}>
          <Card className="border-0 shadow-sm">
            <Card.Body>
              <div className="d-flex align-items-center">
                <div className="bg-info rounded-circle p-3 me-3">
                  <i className="fas fa-plus-circle text-white"></i>
                </div>
                <div>
                  <h4 className="mb-0">{metrics?.myCreatedTasks || 0}</h4>
                  <small className="text-muted">Tasks I Created</small>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={4}>
          <Card className="border-0 shadow-sm">
            <Card.Body>
              <div className="d-flex align-items-center">
                <div className="bg-danger rounded-circle p-3 me-3">
                  <i className="fas fa-exclamation-triangle text-white"></i>
                </div>
                <div>
                  <h4 className="mb-0">{metrics?.overdueTasks || 0}</h4>
                  <small className="text-muted">Overdue Tasks</small>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Recent Tasks */}
      <Row>
        <Col>
          <Card className="border-0 shadow-sm">
            <Card.Header className="bg-white border-bottom">
              <div className="d-flex justify-content-between align-items-center">
                <h5 className="mb-0">Recent Tasks</h5>
                <Link to="/tasks" className="btn btn-outline-primary btn-sm">
                  View All
                </Link>
              </div>
            </Card.Header>
            <Card.Body>
              {recentTasks.length === 0 ? (
                <div className="text-center py-4">
                  <i className="fas fa-tasks fa-3x text-muted mb-3"></i>
                  <p className="text-muted">No tasks assigned to you yet.</p>
                  {authService.canManageTasks() && (
                    <Link to="/tasks/create" className="btn btn-primary">
                      Create First Task
                    </Link>
                  )}
                </div>
              ) : (
                <div className="list-group list-group-flush">
                  {recentTasks.map((task) => (
                    <div key={task.id} className="list-group-item border-0 px-0">
                      <div className="d-flex justify-content-between align-items-start">
                        <div className="flex-grow-1">
                          <Link to={`/tasks/${task.id}`} className="text-decoration-none">
                            <h6 className="mb-1">{task.title}</h6>
                          </Link>
                          <p className="mb-1 text-muted small">{task.description}</p>
                          <small className="text-muted">
                            <i className="fas fa-calendar"></i> {formatDate(task.createdDate)}
                          </small>
                        </div>
                        <div className="d-flex gap-2">
                          <span className={`badge bg-${getTaskStatusVariant(task.status)}`}>
                            {task.status.replace('_', ' ')}
                          </span>
                          <span className={`badge bg-${getPriorityVariant(task.priority)}`}>
                            {task.priority}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default Dashboard;