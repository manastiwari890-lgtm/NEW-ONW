import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import api from '../api/axios';
import Navbar from '../components/Navbar.jsx';
import ProjectCard from '../components/ProjectCard.jsx';
import Modal from '../components/Modal.jsx';

const COLORS = ['#3D5A80', '#E9A23B', '#E07A5F', '#81B29A', '#9B5DE5', '#00B4D8'];

export default function Dashboard() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', color: COLORS[0] });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get('/projects').then((res) => {
      setProjects(res.data.projects);
      setLoading(false);
    });
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await api.post('/projects', form);
      setProjects((prev) => [res.data.project, ...prev]);
      setModalOpen(false);
      setForm({ name: '', description: '', color: COLORS[0] });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-10">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-display font-semibold">Your projects</h1>
            <p className="text-sm text-ink-700/60 mt-1">Boards you own or collaborate on.</p>
          </div>
          <button
            onClick={() => setModalOpen(true)}
            className="flex items-center gap-2 bg-ink-900 text-white rounded-lg px-4 py-2.5 text-sm font-medium hover:bg-ink-800 transition-colors"
          >
            <Plus className="w-4 h-4" /> New project
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-40 bg-white/60 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : projects.length === 0 ? (
          <div className="text-center py-24">
            <p className="text-ink-700/60 mb-4">You don't have any projects yet.</p>
            <button
              onClick={() => setModalOpen(true)}
              className="text-slate-500 font-medium hover:underline text-sm"
            >
              Create your first one →
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {projects.map((p) => (
              <ProjectCard key={p._id} project={p} />
            ))}
          </div>
        )}
      </main>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="New project">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-ink-700/70 mb-1.5">Project name</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-lg border border-ink-900/10 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500/40"
              placeholder="Website redesign"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-ink-700/70 mb-1.5">Description</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={3}
              className="w-full rounded-lg border border-ink-900/10 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500/40"
              placeholder="What's this project about?"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-ink-700/70 mb-2">Color</label>
            <div className="flex gap-2">
              {COLORS.map((c) => (
                <button
                  type="button"
                  key={c}
                  onClick={() => setForm({ ...form, color: c })}
                  className={`w-7 h-7 rounded-full transition-transform ${
                    form.color === c ? 'ring-2 ring-offset-2 ring-ink-900 scale-110' : ''
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>
          <button
            type="submit"
            disabled={busy}
            className="w-full bg-ink-900 text-white rounded-lg py-2.5 text-sm font-medium hover:bg-ink-800 transition-colors disabled:opacity-50"
          >
            {busy ? 'Creating…' : 'Create project'}
          </button>
        </form>
      </Modal>
    </div>
  );
}
