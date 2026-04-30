import { useEffect, useMemo, useState } from "react";
import { ClipboardList, Clock3, Plus, UsersRound } from "lucide-react";
import { api } from "../api";
import TaskCard from "../components/TaskCard";

const initialTask = { title: "", description: "", assignedTo: "", deadline: "" };

const AdminDashboard = () => {
  const [tasks, setTasks] = useState([]);
  const [members, setMembers] = useState([]);
  const [form, setForm] = useState(initialTask);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const load = async () => {
    const [taskData, memberData] = await Promise.all([api("/api/tasks"), api("/api/users/members")]);
    setTasks(taskData);
    setMembers(memberData);
    setForm((current) => ({ ...current, assignedTo: current.assignedTo || memberData[0]?._id || "" }));
  };

  useEffect(() => {
    load().catch((err) => setMessage(err.message));
  }, []);

  const stats = useMemo(() => {
    return {
      total: tasks.length,
      pending: tasks.filter((task) => ["assigned", "submitted"].includes(task.status)).length,
      members: members.length
    };
  }, [tasks, members]);

  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value });

const createTask = async (event) => {
  event.preventDefault();
  setMessage("");
  setBusy(true);
  try {
    const payload = {
      ...form,
      deadline: new Date(form.deadline).toISOString()
    };

    const task = await api("/api/tasks", {
      method: "POST",
      body: JSON.stringify(payload)
    });

    setTasks([task, ...tasks]);
    setForm({ ...initialTask, assignedTo: members[0]?._id || "" });
    setMessage("Task assigned successfully.");
  } catch (err) {
    setMessage(err.message);
  } finally {
    setBusy(false);
  }
};


  const verifyTask = async (id, decision) => {
    const adminNote = decision === "rejected" ? window.prompt("Reason for rejection") || "" : "";
    const updated = await api(`/api/tasks/${id}/verify`, { method: "PATCH", body: JSON.stringify({ decision, adminNote }) });
    setTasks(tasks.map((task) => (task._id === updated._id ? updated : task)));
  };

  return (
    <main className="dashboard-grid">
      <section className="left-column">
        <div className="stat-grid">
          <div className="stat"><ClipboardList size={20} /><span>{stats.total}</span><p>Total tasks</p></div>
          <div className="stat"><Clock3 size={20} /><span>{stats.pending}</span><p>Needs action</p></div>
          <div className="stat"><UsersRound size={20} /><span>{stats.members}</span><p>Members</p></div>
        </div>
        <form className="task-form" onSubmit={createTask}>
          <h2><Plus size={20} /> Assign task</h2>
          <label>Title<input name="title" value={form.title} onChange={update} required /></label>
          <label>Description<textarea name="description" value={form.description} onChange={update} required /></label>
          <label>Member<select name="assignedTo" value={form.assignedTo} onChange={update} required>{members.map((member) => <option key={member._id} value={member._id}>{member.name} ({member.email})</option>)}</select></label>
          <label>Deadline<input name="deadline" type="datetime-local" value={form.deadline} onChange={update} required /></label>
          {message && <div className="info-box">{message}</div>}
          <button className="primary-button" disabled={busy || members.length === 0}>{busy ? "Assigning..." : "Assign task"}</button>
        </form>
      </section>
      <section className="task-list">
        <div className="section-head">
          <h2>All tasks</h2>
          <button className="ghost-button" onClick={() => load()}>Refresh</button>
        </div>
        {tasks.length === 0 ? <div className="empty-state">No tasks yet.</div> : tasks.map((task) => <TaskCard key={task._id} task={task} role="admin" onVerify={verifyTask} />)}
      </section>
    </main>
  );
};

export default AdminDashboard;
