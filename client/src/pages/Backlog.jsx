import { useEffect, useState } from 'react';
import { Link, useOutletContext, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/client';
import { getPriorityMeta, getTypeMeta } from '../utils/constants';
import Avatar from '../components/Avatar';

export default function Backlog() {
  const { projectId } = useParams();
  const { sprints, reload } = useOutletContext();
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const { data } = await api.get(`/issues/project/${projectId}?sprint=backlog`);
      setIssues(data);
    } catch {
      toast.error('Failed to load backlog');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [projectId]);

  const assignToSprint = async (issueId, sprintId) => {
    try {
      await api.put(`/issues/${issueId}`, { sprint: sprintId, status: 'todo' });
      toast.success('Added to sprint');
      load();
      reload?.();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to assign');
    }
  };

  const plannedSprints = sprints?.filter((s) => s.status !== 'completed') || [];

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-jia-600 border-t-transparent" />
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-2 text-2xl font-bold text-slate-900">Backlog</h1>
      <p className="mb-6 text-slate-500">Prioritized work not yet in an active sprint. Assign issues to a sprint to plan work.</p>

      {issues.length === 0 ? (
        <div className="card py-12 text-center text-slate-500">Backlog is empty</div>
      ) : (
        <div className="space-y-2">
          {issues.map((issue) => {
            const typeMeta = getTypeMeta(issue.type);
            const priorityMeta = getPriorityMeta(issue.priority);
            return (
              <div key={issue._id} className="card flex flex-wrap items-center gap-4 p-4">
                <span className="w-20 text-sm font-medium text-jia-600">{issue.key}</span>
                <span className={`rounded px-2 py-0.5 text-xs ${typeMeta.color}`}>{typeMeta.label}</span>
                <Link
                  to={`/projects/${projectId}/issues/${issue._id}`}
                  className="flex-1 font-medium text-slate-800 hover:text-jia-600"
                >
                  {issue.title}
                </Link>
                <span className={`rounded px-2 py-0.5 text-xs ${priorityMeta.color}`}>{priorityMeta.label}</span>
                {issue.assignee && <Avatar user={issue.assignee} size="sm" />}
                <select
                  className="input-field w-auto text-xs"
                  defaultValue=""
                  onChange={(e) => {
                    if (e.target.value) assignToSprint(issue._id, e.target.value);
                    e.target.value = '';
                  }}
                >
                  <option value="">Add to sprint...</option>
                  {plannedSprints.map((s) => (
                    <option key={s._id} value={s._id}>{s.name}</option>
                  ))}
                </select>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
