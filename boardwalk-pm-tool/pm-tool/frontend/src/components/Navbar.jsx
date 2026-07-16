import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { LayoutGrid, Bell, LogOut } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const socketCtx = useSocket();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const notifications = socketCtx?.notifications || [];
  const unreadCount = socketCtx?.unreadCount || 0;

  return (
    <nav className="h-14 bg-ink-900 flex items-center justify-between px-5 shrink-0">
      <Link to="/" className="flex items-center gap-2">
        <div className="w-7 h-7 rounded-md bg-amber-500 flex items-center justify-center">
          <LayoutGrid className="w-4 h-4 text-ink-900" strokeWidth={2.5} />
        </div>
        <span className="text-white font-display font-semibold tracking-tight">Boardwalk</span>
      </Link>

      <div className="flex items-center gap-4">
        <div className="relative" ref={ref}>
          <button
            onClick={() => setOpen((o) => !o)}
            className="relative w-9 h-9 flex items-center justify-center rounded-full hover:bg-white/10 transition-colors"
          >
            <Bell className="w-[18px] h-[18px] text-white/80" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1.5 w-2 h-2 rounded-full bg-coral-500" />
            )}
          </button>

          {open && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-card-hover overflow-hidden z-50">
              <div className="flex items-center justify-between px-4 py-3 border-b border-ink-900/5">
                <span className="text-sm font-semibold">Notifications</span>
                {unreadCount > 0 && (
                  <button
                    onClick={() => socketCtx.markAllRead()}
                    className="text-xs text-slate-500 font-medium hover:underline"
                  >
                    Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-80 overflow-y-auto scrollbar-thin">
                {notifications.length === 0 && (
                  <p className="text-sm text-ink-700/50 px-4 py-6 text-center">Nothing yet — you're all caught up.</p>
                )}
                {notifications.map((n) => (
                  <button
                    key={n._id}
                    onClick={() => !n.read && socketCtx.markRead(n._id)}
                    className={`w-full text-left px-4 py-3 border-b border-ink-900/5 last:border-0 hover:bg-board transition-colors ${
                      !n.read ? 'bg-slate-500/5' : ''
                    }`}
                  >
                    <p className="text-sm text-ink-900">{n.message}</p>
                    <p className="text-xs text-ink-700/50 mt-0.5">
                      {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 pl-3 border-l border-white/10">
          <div
            className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold text-white"
            style={{ backgroundColor: user?.avatarColor || '#3D5A80' }}
          >
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <button onClick={logout} className="text-white/60 hover:text-white transition-colors" title="Sign out">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </nav>
  );
}
