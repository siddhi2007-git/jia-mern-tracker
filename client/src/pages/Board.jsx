import { useEffect, useState } from 'react';
import { useOutletContext, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/client';
import KanbanBoard from '../components/KanbanBoard';

export default function Board() {
  const { projectId } = useParams();
  const { activeSprint } = useOutletContext();
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const { data } = await api.get(`/issues/project/${projectId}`);
      setIssues(data);
    } catch {
      toast.error('Failed to load board');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [projectId]);

  const handleUpdate = (updated) => {
    setIssues((prev) => prev.map((i) => (i._id === updated._id ? updated : i)));
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-jia-600 border-t-transparent" />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Kanban board</h1>
          <p className="text-slate-500">
            {activeSprint
              ? `Active sprint: ${activeSprint.name} — drag cards to update status`
              : 'Drag cards between columns to update status'}
          </p>
        </div>
      </div>
      <KanbanBoard issues={issues} projectId={projectId} onUpdate={handleUpdate} />
    </div>
  );
}
