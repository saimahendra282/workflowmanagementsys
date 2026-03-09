import moment from 'moment';

export const formatDate = (date) => {
  if (!date) return 'N/A';
  return moment(date).format('MMM DD, YYYY HH:mm');
};

export const formatDateShort = (date) => {
  if (!date) return 'N/A';
  return moment(date).format('MMM DD, YYYY');
};

export const isOverdue = (deadline) => {
  if (!deadline) return false;
  return moment(deadline).isBefore(moment());
};

export const getDaysUntilDeadline = (deadline) => {
  if (!deadline) return null;
  const days = moment(deadline).diff(moment(), 'days');
  return days;
};

export const getTaskStatusVariant = (status) => {
  switch (status) {
    case 'CREATED':
      return 'secondary';
    case 'ASSIGNED':
      return 'primary';
    case 'IN_PROGRESS':
      return 'warning';
    case 'REVIEW':
      return 'info';
    case 'APPROVED':
      return 'success';
    case 'REJECTED':
      return 'danger';
    default:
      return 'secondary';
  }
};

export const getPriorityVariant = (priority) => {
  switch (priority) {
    case 'LOW':
      return 'secondary';
    case 'MEDIUM':
      return 'primary';
    case 'HIGH':
      return 'warning';
    case 'URGENT':
      return 'danger';
    default:
      return 'secondary';
  }
};

export const getPriorityIcon = (priority) => {
  switch (priority) {
    case 'LOW':
      return 'fas fa-arrow-down';
    case 'MEDIUM':
      return 'fas fa-minus';
    case 'HIGH':
      return 'fas fa-arrow-up';
    case 'URGENT':
      return 'fas fa-exclamation-triangle';
    default:
      return 'fas fa-minus';
  }
};

export const getStatusIcon = (status) => {
  switch (status) {
    case 'CREATED':
      return 'fas fa-plus-circle';
    case 'ASSIGNED':
      return 'fas fa-user-check';
    case 'IN_PROGRESS':
      return 'fas fa-spinner';
    case 'REVIEW':
      return 'fas fa-eye';
    case 'APPROVED':
      return 'fas fa-check-circle';
    case 'REJECTED':
      return 'fas fa-times-circle';
    default:
      return 'fas fa-circle';
  }
};

export const truncateText = (text, maxLength = 100) => {
  if (!text) return '';
  return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
};

export const handleError = (error) => {
  if (error.response && error.response.data) {
    return error.response.data.message || 'An error occurred';
  }
  return error.message || 'An error occurred';
};