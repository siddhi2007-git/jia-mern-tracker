import { useEffect, useState } from 'react';
import { Outlet, useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import ProjectSidebar from './ProjectSidebar';
import CreateIssueModal from './CreateIssueModal';

export default function ProjectLayout() {
  const { projectId } = useParams();
  const { user, logout } = useAuth();
  const [project, setProject] = useState(null);
  const [sprints, setSprints] = useState([]);
  const [showCreateIssue, setShowCreateIssue] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const [projRes, sprintRes] = await Promise.all([
        api.get(`/projects/${projectId}`),
        api.get(`/sprints/project/${projectId}`),
      ]);
      setProject(projRes.data);
      setSprints(sprintRes.data);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to load project';
      toast.error(msg);
      console.error('Project load error:', err.response?.data || err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    load();
  }, [projectId]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-jia-600 border-t-transparent" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4">
        <p className="text-slate-600">Project not found</p>
        <Link to="/" className="btn-primary">Back to dashboard</Link>
      </div>
    );
  }

  const activeSprint = sprints.find((s) => s.status === 'active');

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <header className="flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4">
        <div className="flex items-center gap-4">
          <Link to="/" className="flex items-center gap-2 font-bold text-jia-700">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-jia-600 text-sm text-white">J</span>
            Jia
          </Link>
          <span className="text-slate-300">/</span>
          <span className="text-sm font-medium text-slate-700">{project.name}</span>
        </div>
        <div className="flex items-center gap-3">
          <button className="btn-primary" onClick={() => setShowCreateIssue(true)}>
            + Create issue
          </button>
          <span className="text-sm text-slate-600">{user?.name}</span>
          <button onClick={logout} className="btn-secondary text-xs">
            Logout
          </button>
        </div>
      </header>
      <div className="flex flex-1 overflow-hidden">
        <ProjectSidebar project={project} />
        <main className="flex-1 overflow-auto p-6">
          <Outlet context={{ project, sprints, activeSprint, reload: load, setSprints }} />
        </main>
      </div>
      <CreateIssueModal
        open={showCreateIssue}
        onClose={() => setShowCreateIssue(false)}
        projectId={projectId}
        sprints={sprints}
        defaultSprint={activeSprint?._id}
        onCreated={() => load()}
      />
    </div>
  );
}
