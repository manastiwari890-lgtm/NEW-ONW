import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import Modal from './Modal.jsx';
import CommentSection from './CommentSection.jsx';
import api from '../api/axios';

export default function TaskModal({ task, members, onClose, onUpdated, onDeleted }) {
  const [form, setForm] = useState({
    title: task.title,
    description: task.description || '',
    priority: task.priority,
    status: task.status,
    assignee: task.assignee?._id || '',
    dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '',
  });
  const [comments, setComments] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get(`/tasks/${task._id}/comments`).then((res) => setComments(res.data.comments));
  }, [task._id]);

  const save = async (patch) => {
    setSaving(true);
    try {
      const res = await api.put(`/tasks/${task._id}`, patch);
      onUpdated(res.data.task);
    } finally {
      setSaving(false);
    }
  };

  const handleBlurSave = () => {
    save({
      title: form.title,
      description: form.description,
      priority: form.priority,
      assignee: form.assignee || null,
      dueDate: form.dueDate || null,
    });
  };

  const handleDelete = async () => {
    if (!confirm('Delete this task? This cannot be undone.')) return;
    await api.delete(`/tasks/${task._id}`);
    onDeleted(task._id);
  };

  return (
    <Modal open onClose={onClose} title="Task details" maxWidth="max-w-xl">
      <div className="space-y-5">
        <input
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          onBlur={handleBlurSave}
          className="w-full text-lg font-display font-semibold border-none focus:outline-none focus:ring-0 px-0"
          placeholder="Task title"
        />

        <textarea
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          onBlur={handleBlurSave}
          rows={3}
          placeholder="Add a description…"
          className="w-full rounded-lg border border-ink-900/10 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500/40"
        />

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-ink-700/70 mb-1.5">Status</label>
            <select
              value={form.status}
              onChange={(e) => {
                setForm({ ...form, status: e.target.value });
                save({ status: e.target.value });
              }}
              className="w-full rounded-lg border border-ink-900/10 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500/40"
            >
              <option value="todo">To Do</option>
              <option value="in_progress">In Progress</option>
              <option value="done">Done</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-ink-700/70 mb-1.5">Priority</label>
            <select
              value={form.priority}
              onChange={(e) => {
                setForm({ ...form, priority: e.target.value });
                save({ priority: e.target.value });
              }}
              className="w-full rounded-lg border border-ink-900/10 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500/40"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-ink-700/70 mb-1.5">Assignee</label>
            <select
              value={form.assignee}
              onChange={(e) => {
                setForm({ ...form, assignee: e.target.value });
                save({ assignee: e.target.value || null });
              }}
              className="w-full rounded-lg border border-ink-900/10 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500/40"
            >
              <option value="">Unassigned</option>
              {members.map((m) => (
                <option key={m._id} value={m._id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-ink-700/70 mb-1.5">Due date</label>
            <input
              type="date"
              value={form.dueDate}
              onChange={(e) => {
                setForm({ ...form, dueDate: e.target.value });
                save({ dueDate: e.target.value || null });
              }}
              className="w-full rounded-lg border border-ink-900/10 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500/40"
            />
          </div>
        </div>

        <div className="border-t border-ink-900/5 pt-5">
          <CommentSection taskId={task._id} comments={comments} setComments={setComments} />
        </div>

        <div className="border-t border-ink-900/5 pt-4 flex justify-between items-center">
          <span className="text-xs text-ink-700/40">{saving ? 'Saving…' : ' '}</span>
          <button
            onClick={handleDelete}
            className="flex items-center gap-1.5 text-sm text-coral-500 hover:underline"
          >
            <Trash2 className="w-3.5 h-3.5" /> Delete task
          </button>
        </div>
      </div>
    </Modal>
  );
}
