// Status and priority display utilities

export const PROJECT_STATUS = {
  planning: { label: 'Planning', color: 'default' },
  'ui-ux': { label: 'UI/UX Design', color: 'purple' },
  development: { label: 'Development', color: 'blue' },
  testing: { label: 'Testing', color: 'yellow' },
  revision: { label: 'Revision', color: 'orange' },
  delivery: { label: 'Delivery', color: 'green' },
  completed: { label: 'Completed', color: 'green' },
};

export const TASK_STATUS = {
  pending: { label: 'Pending', color: 'default' },
  'in-progress': { label: 'In Progress', color: 'blue' },
  review: { label: 'Review', color: 'yellow' },
  completed: { label: 'Completed', color: 'green' },
  delayed: { label: 'Delayed', color: 'red' },
};

export const PRIORITY = {
  low: { label: 'Low', color: 'default' },
  medium: { label: 'Medium', color: 'yellow' },
  high: { label: 'High', color: 'orange' },
  urgent: { label: 'Urgent', color: 'red' },
};

export const PROJECT_TYPES = ['web', 'mobile', 'design', 'backend', 'fullstack', 'other'];
export const PHASES = ['design', 'development', 'testing', 'delivery', 'other'];

export const formatDate = (date) => {
  if (!date) return 'N/A';
  return new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

export const formatRelativeTime = (date) => {
  if (!date) return '';
  const now = new Date();
  const d = new Date(date);
  const diff = now - d;
  const mins = Math.floor(diff / 60000);
  const hrs = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  if (hrs < 24) return `${hrs}h ago`;
  if (days < 7) return `${days}d ago`;
  return formatDate(date);
};

export const getDaysRemaining = (deadline) => {
  if (!deadline) return null;
  const now = new Date();
  const d = new Date(deadline);
  const diff = Math.ceil((d - now) / (1000 * 60 * 60 * 24));
  return diff;
};

export const getDeadlineColor = (deadline, status) => {
  if (status === 'completed') return 'text-green-600';
  const days = getDaysRemaining(deadline);
  if (days === null) return '';
  if (days < 0) return 'text-red-500';
  if (days <= 3) return 'text-orange-500';
  if (days <= 7) return 'text-yellow-500';
  return 'text-gray-500 dark:text-gray-400';
};
