export const formatDate = (dateString) => {
  const options = { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' };
  return new Date(dateString).toLocaleDateString(undefined, options);
};

export const getSeverityColor = (severity) => {
  switch (severity) {
    case 'Normal':
      return 'bg-success text-white';
    case 'Moderate':
      return 'bg-yellow-500 text-white';
    case 'Critical':
      return 'bg-primary text-white';
    default:
      return 'bg-surface-card text-text-secondary';
  }
};

export const getSeverityBadge = (severity) => {
  switch (severity) {
    case 'Normal':
      return '🟢 Normal';
    case 'Moderate':
      return '🟡 Moderate';
    case 'Critical':
      return '🔴 Critical';
    default:
      return '⚪ Unknown';
  }
};
