import { useState } from 'react';
import { UserMinus } from 'lucide-react';
import Modal from './Modal.jsx';
import api from '../api/axios';

export default function MembersPanel({ project, onClose, onUpdated, currentUserId }) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const isOwner = project.owner._id === currentUserId;

  const handleInvite = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await api.post(`/projects/${project._id}/members`, { email });
      onUpdated(res.data.project);
      setEmail('');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not add that member');
    } finally {
      setBusy(false);
    }
  };

  const handleRemove = async (userId) => {
    const res = await api.delete(`/projects/${project._id}/members/${userId}`);
    onUpdated(res.data.project);
  };

  return (
    <Modal open onClose={onClose} title="Project members">
      <div className="space-y-5">
        {isOwner && (
          <form onSubmit={handleInvite} className="flex gap-2">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="teammate@example.com"
              className="flex-1 rounded-lg border border-ink-900/10 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500/40"
            />
            <button
              type="submit"
              disabled={busy}
              className="bg-ink-900 text-white rounded-lg px-4 py-2 text-sm font-medium hover:bg-ink-800 transition-colors disabled:opacity-50"
            >
              Invite
            </button>
          </form>
        )}
        {error && <p className="text-sm text-coral-500">{error}</p>}

        <div className="space-y-2">
          {project.members.map((m) => (
            <div key={m._id} className="flex items-center justify-between px-3 py-2 rounded-lg hover:bg-board">
              <div className="flex items-center gap-2.5">
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-semibold text-white"
                  style={{ backgroundColor: m.avatarColor }}
                >
                  {m.name[0]?.toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-medium text-ink-900">
                    {m.name} {m._id === project.owner._id && <span className="text-ink-700/40 font-normal">· Owner</span>}
                  </p>
                  <p className="text-xs text-ink-700/50">{m.email}</p>
                </div>
              </div>
              {isOwner && m._id !== project.owner._id && (
                <button
                  onClick={() => handleRemove(m._id)}
                  className="text-ink-700/30 hover:text-coral-500 transition-colors"
                >
                  <UserMinus className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </Modal>
  );
}
