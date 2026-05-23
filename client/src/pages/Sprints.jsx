import { useEffect, useState } from 'react';
import { useOutletContext, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/client';
import Modal from '../components/Modal';

export default function Sprints() {
  const { projectId } = useParams();
  const { project, reload } = useOutletContext();
  const isAdmin = project?.currentUserRole === 'admin';
  const [sprints, setSprints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ name: '', goal: '', startDate: '', endDate: '' });

  const load = async () => {
    try {
      const { data } = await api.get(`/sprints/project/${projectId}`);
      setSprints(data);
    } catch {
      toast.error('Failed to load sprints');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [projectId]);

  const createSprint = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/sprints/project/${projectId}`, form);
      toast.success('Sprint created');
      setShowCreate(false);
      setForm({ name: '', goal: '', startDate: '', endDate: '' });
      load();
      reload?.();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create sprint');
    }
  };

  const startSprint = async (id) => {
    try {
      await api.post(`/sprints/${id}/start`);
      toast.success('Sprint started');
      load();
      reload?.();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to start sprint');
    }
  };

  const completeSprint = async (id) => {
    try {
      const { data } = await api.post(`/sprints/${id}/complete`);
      toast.success(`Sprint completed. ${data.movedToBacklog} issues moved to backlog.`);
      load();
      reload?.();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to complete sprint');
    }
  };

  const statusBadge = (status) => {
    const styles = {
      planned: 'bg-slate-100 text-slate-700',
      active: 'bg-emerald-100 text-emerald-700',
      completed: 'bg-blue-100 text-blue-700',
    };
    return (
      <span className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${styles[status]}`}>
        {status}
      </span>
    );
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
          <h1 className="text-2xl font-bold text-slate-900">Sprints</h1>
          <p className="text-slate-500">Plan and run Agile sprints for this project</p>
        </div>
        {isAdmin && (
          <button className="btn-primary" onClick={() => setShowCreate(true)}>
            + Create sprint
          </button>
        )}
      </div>

      <div className="space-y-4">
        {sprints.length === 0 ? (
          <div className="card py-12 text-center text-slate-500">No sprints yet</div>
        ) : (
          sprints.map((s) => (
            <div key={s._id} className="card p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="mb-2 flex items-center gap-2">
                    <h3 className="text-lg font-semibold">{s.name}</h3>
                    {statusBadge(s.status)}
                  </div>
                  {s.goal && <p className="mb-2 text-sm text-slate-600">{s.goal}</p>}
                  <p className="text-xs text-slate-500">
                    {s.issueCount || 0} issues
                    {s.startDate && ` · ${new Date(s.startDate).toLocaleDateString()}`}
                    {s.endDate && ` – ${new Date(s.endDate).toLocaleDateString()}`}
                  </p>
                </div>
                {isAdmin && (
                  <div className="flex gap-2">
                    {s.status === 'planned' && (
                      <button className="btn-primary text-xs" onClick={() => startSprint(s._id)}>
                        Start sprint
                      </button>
                    )}
                    {s.status === 'active' && (
                      <button className="btn-secondary text-xs" onClick={() => completeSprint(s._id)}>
                        Complete sprint
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Create sprint">
        <form onSubmit={createSprint} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium">Sprint name</label>
            <input className="input-field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Sprint goal</label>
            <textarea className="input-field" value={form.goal} onChange={(e) => setForm({ ...form, goal: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium">Start date</label>
              <input type="date" className="input-field" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">End date</label>
              <input type="date" className="input-field" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" className="btn-secondary" onClick={() => setShowCreate(false)}>Cancel</button>
            <button type="submit" className="btn-primary">Create</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
