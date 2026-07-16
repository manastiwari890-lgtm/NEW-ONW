import { useState } from 'react';
import Modal from './Modal.jsx';
import api from '../api/axios';

export default function AddTaskModal({ projectId, status, members, onClose, onCreated }) {
  const [form, setForm] = useState({ title: '', description: '', priority: 'medium', assignee: '', dueDate: '' });
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await api.post(`/projects/${projectId}/tasks`, {
        ...form,
        assignee: form.assignee || undefined,
        dueDate: form.dueDate || undefined,
        status,
      });
      onCreated(res.data.task);
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open onClose={onClose} title="New task">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-ink-700/70 mb-1.5">Title</label>
          <input
            required
            autoFocus
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="w-full rounded-lg border border-ink-900/10 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500/40"
            placeholder="Design the landing page hero"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-ink-700/70 mb-1.5">Description</label>
          <textarea
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            rows={2}
            className="w-full rounded-lg border border-ink-900/10 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500/40"
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-ink-700/70 mb-1.5">Priority</label>
            <select
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value })}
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
              onChange={(e) => setForm({ ...form, assignee: e.target.value })}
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
        </div>
        <div>
          <label className="block text-xs font-medium text-ink-700/70 mb-1.5">Due date</label>
          <input
            type="date"
            value={form.dueDate}
            onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
            className="w-full rounded-lg border border-ink-900/10 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500/40"
          />
        </div>
        <button
          type="submit"
          disabled={busy}
          className="w-full bg-ink-900 text-white rounded-lg py-2.5 text-sm font-medium hover:bg-ink-800 transition-colors disabled:opacity-50"
        >
          {busy ? 'Adding…' : 'Add task'}
        </button>
      </form>
    </Modal>
  );
}
