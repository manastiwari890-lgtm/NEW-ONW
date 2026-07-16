import { useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { Send, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

export default function CommentSection({ taskId, comments, setComments }) {
  const { user } = useAuth();
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setBusy(true);
    try {
      const res = await api.post(`/tasks/${taskId}/comments`, { text });
      setComments((prev) => [...prev, res.data.comment]);
      setText('');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id) => {
    await api.delete(`/comments/${id}`);
    setComments((prev) => prev.filter((c) => c._id !== id));
  };

  return (
    <div>
      <h3 className="text-sm font-semibold text-ink-900 mb-3">
        Comments {comments.length > 0 && <span className="text-ink-700/40">({comments.length})</span>}
      </h3>

      <div className="space-y-3 mb-4 max-h-56 overflow-y-auto scrollbar-thin pr-1">
        {comments.length === 0 && (
          <p className="text-sm text-ink-700/40">No comments yet. Start the discussion below.</p>
        )}
        {comments.map((c) => (
          <div key={c._id} className="flex gap-2.5 group">
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-semibold text-white shrink-0 mt-0.5"
              style={{ backgroundColor: c.author.avatarColor }}
            >
              {c.author.name[0]?.toUpperCase()}
            </div>
            <div className="flex-1 bg-board rounded-lg px-3 py-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-ink-900">{c.author.name}</span>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-ink-700/40">
                    {formatDistanceToNow(new Date(c.createdAt), { addSuffix: true })}
                  </span>
                  {c.author._id === user.id && (
                    <button
                      onClick={() => handleDelete(c._id)}
                      className="opacity-0 group-hover:opacity-100 text-ink-700/30 hover:text-coral-500 transition-opacity"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
              <p className="text-sm text-ink-900 mt-0.5 whitespace-pre-wrap">{c.text}</p>
            </div>
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Write a comment…"
          className="flex-1 rounded-lg border border-ink-900/10 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500/40"
        />
        <button
          type="submit"
          disabled={busy || !text.trim()}
          className="w-9 h-9 rounded-lg bg-ink-900 text-white flex items-center justify-center hover:bg-ink-800 transition-colors disabled:opacity-40 shrink-0"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
