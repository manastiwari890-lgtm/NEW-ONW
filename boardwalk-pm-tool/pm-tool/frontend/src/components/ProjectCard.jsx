import { Link } from 'react-router-dom';
import { Users } from 'lucide-react';

export default function ProjectCard({ project }) {
  return (
    <Link
      to={`/projects/${project._id}`}
      className="group bg-white rounded-xl shadow-card hover:shadow-card-hover transition-shadow p-5 flex flex-col gap-4"
    >
      <div className="flex items-start justify-between">
        <div className="w-10 h-10 rounded-lg flex items-center justify-center font-display font-semibold text-white"
          style={{ backgroundColor: project.color }}
        >
          {project.name[0]?.toUpperCase()}
        </div>
      </div>
      <div>
        <h3 className="font-display font-semibold text-ink-900 group-hover:text-slate-500 transition-colors">
          {project.name}
        </h3>
        <p className="text-sm text-ink-700/60 mt-1 line-clamp-2">
          {project.description || 'No description yet.'}
        </p>
      </div>
      <div className="flex items-center justify-between mt-auto pt-2 border-t border-ink-900/5">
        <div className="flex items-center gap-1.5 text-ink-700/50 text-xs">
          <Users className="w-3.5 h-3.5" />
          {project.members.length} member{project.members.length !== 1 ? 's' : ''}
        </div>
        <div className="flex -space-x-2">
          {project.members.slice(0, 4).map((m) => (
            <div
              key={m._id}
              title={m.name}
              className="w-6 h-6 rounded-full border-2 border-white flex items-center justify-center text-[10px] font-semibold text-white"
              style={{ backgroundColor: m.avatarColor }}
            >
              {m.name[0]?.toUpperCase()}
            </div>
          ))}
        </div>
      </div>
    </Link>
  );
}
