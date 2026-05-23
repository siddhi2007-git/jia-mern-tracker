import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import CreateProjectModal from '../components/CreateProjectModal';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);

  const load = async () => {
    try {
      const { data } = await api.get('/projects');
      setProjects(data);
    } catch {
      toast.error('Failed to load projects');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-jia-600 font-bold text-white">J</span>
            <span className="text-xl font-bold text-jia-700">Jia</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-600">Hi, {user?.name}</span>
            <button onClick={logout} className="btn-secondary">Logout</button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Your projects</h1>
            <p className="text-slate-500">Manage Agile workflows, sprints, and Kanban boards</p>
          </div>
          <button className="btn-primary" onClick={() => setShowCreate(true)}>
            + New project
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-jia-600 border-t-transparent" />
          </div>
        ) : projects.length === 0 ? (
          <div className="card flex flex-col items-center py-16 text-center">
            <p className="mb-4 text-slate-500">No projects yet. Create your first project to get started.</p>
            <button className="btn-primary" onClick={() => setShowCreate(true)}>Create project</button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((p) => (
              <Link key={p._id} to={`/projects/${p._id}`} className="card group p-5 transition hover:border-jia-300 hover:shadow-md">
                <div className="mb-3 flex items-center gap-2">
                  <span className="rounded bg-jia-600 px-2 py-0.5 text-xs font-bold text-white">{p.key}</span>
                  {p.activeSprint && (
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700">
                      Sprint active
                    </span>
                  )}
                </div>
                <h3 className="mb-1 font-semibold text-slate-900 group-hover:text-jia-700">{p.name}</h3>
                <p className="mb-4 line-clamp-2 text-sm text-slate-500">{p.description || 'No description'}</p>
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>{p.issueCount || 0} issues</span>
                  <span>{p.members?.length + 1 || 1} members</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>

      <CreateProjectModal open={showCreate} onClose={() => setShowCreate(false)} onCreated={load} />
    </div>
  );
}
