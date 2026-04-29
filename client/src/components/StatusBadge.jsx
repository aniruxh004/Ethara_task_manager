const labels = {
  assigned: "Assigned",
  submitted: "Submitted",
  approved: "Approved",
  rejected: "Rejected",
  overdue: "Overdue"
};

const StatusBadge = ({ status }) => {
  return <span className={`status ${status}`}>{labels[status] || status}</span>;
};

export default StatusBadge;
