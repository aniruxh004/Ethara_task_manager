import { useEffect, useMemo, useState } from "react";
import { Camera, CheckCircle2, Clock3 } from "lucide-react";
import { api } from "../api";
import StatusBadge from "../components/StatusBadge";

const dateTime = (value) => new Date(value).toLocaleString([], { dateStyle: "medium", timeStyle: "short" });

const MemberDashboard = () => {
  const [tasks, setTasks] = useState([]);
  const [files, setFiles] = useState({});
  const [message, setMessage] = useState("");
  const [busyId, setBusyId] = useState("");

  const load = async () => {
    const data = await api("/api/tasks");
    setTasks(data);
  };

  useEffect(() => {
    load().catch((err) => setMessage(err.message));
  }, []);

  const stats = useMemo(() => ({
    open: tasks.filter((task) => ["assigned", "rejected"].includes(task.status)).length,
    submitted: tasks.filter((task) => task.status === "submitted").length,
    approved: tasks.filter((task) => task.status === "approved").length
  }), [tasks]);

  const submitProof = async (taskId) => {
    const proof = files[taskId];
    if (!proof) {
      setMessage("Choose an image proof before submitting.");
      return;
    }
    const formData = new FormData();
    formData.append("proof", proof);
    setBusyId(taskId);
    setMessage("");
    try {
      const updated = await api(`/api/tasks/${taskId}/submit`, { method: "POST", body: formData });
      setTasks(tasks.map((task) => (task._id === updated._id ? updated : task)));
      setFiles({ ...files, [taskId]: null });
      setMessage("Proof submitted for admin verification.");
    } catch (err) {
      setMessage(err.message);
    } finally {
      setBusyId("");
    }
  };

  return (
    <main className="member-layout">
      <section className="stat-grid">
        <div className="stat"><Clock3 size={20} /><span>{stats.open}</span><p>Open</p></div>
        <div className="stat"><Camera size={20} /><span>{stats.submitted}</span><p>Submitted</p></div>
        <div className="stat"><CheckCircle2 size={20} /><span>{stats.approved}</span><p>Approved</p></div>
      </section>
      {message && <div className="info-box">{message}</div>}
      <section className="member-task-list">
        {tasks.length === 0 ? <div className="empty-state">No assigned tasks yet.</div> : tasks.map((task) => {
          const canSubmit = ["assigned", "rejected"].includes(task.status) && new Date(task.deadline) > new Date();
          return (
            <article className="task-card member-card" key={task._id}>
              <div className="task-head">
                <div>
                  <h3>{task.title}</h3>
                  <p>{task.description}</p>
                </div>
                <StatusBadge status={task.status} />
              </div>
              <div className="meta-grid">
                <span>Deadline: {dateTime(task.deadline)}</span>
                <span>Assigned by: {task.assignedBy?.name}</span>
              </div>
              {task.adminNote && <p className="note">Admin note: {task.adminNote}</p>}
              {canSubmit && (
                <div className="submit-row">
                  <label className="file-control">
                    <Camera size={18} />
                    <input type="file" accept="image/*" onChange={(event) => setFiles({ ...files, [task._id]: event.target.files[0] })} />
                    <span>{files[task._id]?.name || "Choose proof image"}</span>
                  </label>
                  <button className="primary-button compact" onClick={() => submitProof(task._id)} disabled={busyId === task._id}>
                    {busyId === task._id ? "Submitting..." : "Submit proof"}
                  </button>
                </div>
              )}
            </article>
          );
        })}
      </section>
    </main>
  );
};

export default MemberDashboard;
