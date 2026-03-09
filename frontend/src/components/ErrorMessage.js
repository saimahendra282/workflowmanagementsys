import React from 'react';
import { Alert, Button } from 'react-bootstrap';

const ErrorMessage = ({ 
  message, 
  variant = 'danger', 
  showRetry = false, 
  onRetry = null,
  className = '' 
}) => {
  return (
    <Alert variant={variant} className={`d-flex align-items-center ${className}`}>
      <div className="flex-grow-1">
        <i className="fas fa-exclamation-circle me-2"></i>
        {message}
      </div>
      {showRetry && onRetry && (
        <Button variant={`outline-${variant}`} size="sm" onClick={onRetry}>
          <i className="fas fa-redo"></i> Retry
        </Button>
      )}
    </Alert>
  );
};

export default ErrorMessage;