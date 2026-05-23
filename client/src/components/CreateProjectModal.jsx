import { useState } from 'react';
import toast from 'react-hot-toast';
import api from '../api/client';
import Modal from './Modal';

export default function CreateProjectModal({ open, onClose, onCreated }) {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: '', key: '', description: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/projects', form);
      toast.success(`Project ${data.key} created`);
      onCreated(data);
      onClose();
      setForm({ name: '', key: '', description: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create project');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Create project">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Project name</label>
          <input
            className="input-field"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Website Redesign"
            required
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Project key</label>
          <input
            className="input-field uppercase"
            value={form.key}
            onChange={(e) => setForm({ ...form, key: e.target.value.toUpperCase().slice(0, 6) })}
            placeholder="WEB"
            maxLength={6}
            required
          />
          <p className="mt-1 text-xs text-slate-500">2-6 letters. Issues will be WEB-1, WEB-2, etc.</p>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Description</label>
          <textarea
            className="input-field min-h-[60px]"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>
        <div className="flex justify-end gap-2">
          <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Creating...' : 'Create'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
