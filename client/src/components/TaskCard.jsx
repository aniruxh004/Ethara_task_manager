import { CalendarClock, CheckCircle2, UserRound, XCircle } from "lucide-react";
import StatusBadge from "./StatusBadge";
import ProofPreview from "./ProofPreview";

const dateTime = (value) => new Date(value).toLocaleString([], { dateStyle: "medium", timeStyle: "short" });

const TaskCard = ({ task, role, onVerify }) => {
  const isLate = new Date(task.deadline) < new Date() && task.status === "assigned";

  return (
    <article className="task-card">
      <div className="task-head">
        <div>
          <h3>{task.title}</h3>
          <p>{task.description}</p>
        </div>
        <StatusBadge status={isLate ? "overdue" : task.status} />
      </div>
      <div className="meta-grid">
        <span><UserRound size={16} /> {role === "admin" ? task.assignedTo?.name : task.assignedBy?.name}</span>
        <span><CalendarClock size={16} /> {dateTime(task.deadline)}</span>
      </div>
      {task.proofImageUrl && <ProofPreview url={task.proofImageUrl} />}
      {task.adminNote && <p className="note">Admin note: {task.adminNote}</p>}
      {role === "admin" && task.status === "submitted" && (
        <div className="action-row">
          <button className="approve-button" onClick={() => onVerify(task._id, "approved")}>
            <CheckCircle2 size={18} /> Approve
          </button>
          <button className="reject-button" onClick={() => onVerify(task._id, "rejected")}>
            <XCircle size={18} /> Reject
          </button>
        </div>
      )}
    </article>
  );
};

export default TaskCard;
