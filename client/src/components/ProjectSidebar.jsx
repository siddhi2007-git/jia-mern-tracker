import { NavLink, useParams } from 'react-router-dom';

const links = [
  { to: '', label: 'Overview', icon: '📊', end: true },
  { to: 'board', label: 'Board', icon: '📋' },
  { to: 'backlog', label: 'Backlog', icon: '📥' },
  { to: 'sprints', label: 'Sprints', icon: '🏃' },
  { to: 'settings', label: 'Settings', icon: '⚙️' },
];

export default function ProjectSidebar({ project }) {
  const { projectId } = useParams();
  const base = `/projects/${projectId}`;

  return (
    <aside className="w-56 shrink-0 border-r border-slate-200 bg-white p-4">
      <div className="mb-6">
        <div className="mb-1 flex items-center gap-2">
          <span className="rounded bg-jia-600 px-2 py-0.5 text-xs font-bold text-white">{project?.key}</span>
        </div>
        <h2 className="truncate text-sm font-semibold text-slate-900">{project?.name}</h2>
      </div>
      <nav className="space-y-1">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={`${base}/${link.to}`}
            end={link.end}
            className={({ isActive }) =>
              `flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
                isActive ? 'bg-jia-50 text-jia-700' : 'text-slate-600 hover:bg-slate-50'
              }`
            }
          >
            <span>{link.icon}</span>
            {link.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
