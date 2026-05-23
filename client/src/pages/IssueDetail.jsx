import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/client';
import Avatar from '../components/Avatar';
import { ISSUE_TYPES, PRIORITIES, BOARD_COLUMNS } from '../utils/constants';

const ALL_STATUSES = [
  { value: 'backlog', label: 'Backlog' },
  ...BOARD_COLUMNS.map((c) => ({ value: c.id, label: c.label })),
];

export default function IssueDetail() {
  const { projectId, issueId } = useParams();
  const navigate = useNavigate();
  const [issue, setIssue] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');
  const [loading, setLoading] = useState(true);
  const [members, setMembers] = useState([]);

  const load = async () => {
    try {
      const [issueRes, commentsRes, projectRes] = await Promise.all([
        api.get(`/issues/${issueId}`),
        api.get(`/comments/issue/${issueId}`),
        api.get(`/projects/${projectId}`),
      ]);
      setIssue(issueRes.data);
      setComments(commentsRes.data);
      const p = projectRes.data;
      const all = [
        p.owner,
        ...(p.members?.map((m) => m.user) || []),
      ].filter(Boolean);
      setMembers(all);
    } catch {
      toast.error('Failed to load issue');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [issueId]);

  const updateField = async (field, value) => {
    try {
      const { data } = await api.put(`/issues/${issueId}`, { [field]: value });
      setIssue(data);
      toast.success('Updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  const addComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    try {
      const { data } = await api.post(`/comments/issue/${issueId}`, { text: commentText });
      setComments([...comments, data]);
      setCommentText('');
      toast.success('Comment added');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add comment');
    }
  };

  const deleteIssue = async () => {
    if (!confirm('Delete this issue?')) return;
    try {
      await api.delete(`/issues/${issueId}`);
      toast.success('Issue deleted');
      navigate(`/projects/${projectId}/board`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-jia-600 border-t-transparent" />
      </div>
    );
  }

  if (!issue) return <p>Issue not found</p>;

  return (
    <div className="mx-auto max-w-4xl">
      <Link to={`/projects/${projectId}/board`} className="mb-4 inline-block text-sm text-jia-600 hover:underline">
        ← Back to board
      </Link>

      <div className="card mb-6 p-6">
        <div className="mb-4 flex items-start justify-between">
          <div>
            <span className="text-sm font-medium text-jia-600">{issue.key}</span>
            <input
              className="mt-1 block w-full text-xl font-bold text-slate-900 outline-none focus:ring-0"
              value={issue.title}
              onChange={(e) => setIssue({ ...issue, title: e.target.value })}
              onBlur={(e) => updateField('title', e.target.value)}
            />
          </div>
          <button onClick={deleteIssue} className="text-sm text-red-500 hover:text-red-700">
            Delete
          </button>
        </div>

        <textarea
          className="input-field mb-6 min-h-[100px]"
          value={issue.description || ''}
          onChange={(e) => setIssue({ ...issue, description: e.target.value })}
          onBlur={(e) => updateField('description', e.target.value)}
          placeholder="Add a description..."
        />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-500">Status</label>
            <select
              className="input-field"
              value={issue.status}
              onChange={(e) => updateField('status', e.target.value)}
            >
              {ALL_STATUSES.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-500">Type</label>
            <select className="input-field" value={issue.type} onChange={(e) => updateField('type', e.target.value)}>
              {ISSUE_TYPES.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-500">Priority</label>
            <select className="input-field" value={issue.priority} onChange={(e) => updateField('priority', e.target.value)}>
              {PRIORITIES.map((p) => (
                <option key={p.value} value={p.value}>{p.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-500">Assignee</label>
            <select
              className="input-field"
              value={issue.assignee?._id || ''}
              onChange={(e) => updateField('assignee', e.target.value || null)}
            >
              <option value="">Unassigned</option>
              {members.map((m) => (
                <option key={m._id} value={m._id}>{m.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-4 text-sm text-slate-500">
          <span>Reporter: {issue.reporter?.name}</span>
          {issue.sprint && <span>Sprint: {issue.sprint?.name}</span>}
        </div>
      </div>

      <div className="card p-6">
        <h2 className="mb-4 font-semibold">Comments ({comments.length})</h2>
        <form onSubmit={addComment} className="mb-6">
          <textarea
            className="input-field mb-2 min-h-[80px]"
            placeholder="Add a comment..."
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
          />
          <button type="submit" className="btn-primary">Comment</button>
        </form>
        <div className="space-y-4">
          {comments.map((c) => (
            <div key={c._id} className="flex gap-3 border-t border-slate-100 pt-4 first:border-0 first:pt-0">
              <Avatar user={c.author} />
              <div>
                <p className="text-sm font-medium">{c.author?.name}</p>
                <p className="text-xs text-slate-400">{new Date(c.createdAt).toLocaleString()}</p>
                <p className="mt-1 text-slate-700">{c.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
