import { useState } from 'react';
import toast from 'react-hot-toast';
import api from '../api/client';
import Modal from './Modal';
import { ISSUE_TYPES, PRIORITIES } from '../utils/constants';

export default function CreateIssueModal({ open, onClose, projectId, sprints, defaultSprint, onCreated }) {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    type: 'task',
    priority: 'medium',
    status: 'backlog',
    sprint: defaultSprint || '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return toast.error('Title is required');
    setLoading(true);
    try {
      const payload = { ...form, sprint: form.sprint || null };
      if (payload.sprint) payload.status = 'todo';
      const { data } = await api.post(`/issues/project/${projectId}`, payload);
      toast.success(`Created ${data.key}`);
      onCreated(data);
      onClose();
      setForm({ title: '', description: '', type: 'task', priority: 'medium', status: 'backlog', sprint: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create issue');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Create issue" wide>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Title</label>
          <input
            className="input-field"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="What needs to be done?"
            autoFocus
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Description</label>
          <textarea
            className="input-field min-h-[80px]"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Type</label>
            <select className="input-field" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              {ISSUE_TYPES.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Priority</label>
            <select className="input-field" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
              {PRIORITIES.map((p) => (
                <option key={p.value} value={p.value}>{p.label}</option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Sprint (optional)</label>
          <select className="input-field" value={form.sprint} onChange={(e) => setForm({ ...form, sprint: e.target.value })}>
            <option value="">Backlog only</option>
            {sprints?.map((s) => (
              <option key={s._id} value={s._id}>{s.name} ({s.status})</option>
            ))}
          </select>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Creating...' : 'Create issue'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
