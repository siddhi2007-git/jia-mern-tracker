import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/client';
import Avatar from '../components/Avatar';

export default function ProjectSettings() {
  const { project, reload } = useOutletContext();
  const isAdmin = project?.currentUserRole === 'admin';
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('member');
  const [name, setName] = useState(project?.name || '');
  const [description, setDescription] = useState(project?.description || '');

  const addMember = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/projects/${project._id}/members`, { email, role });
      toast.success('Member added');
      setEmail('');
      reload?.();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add member');
    }
  };

  const saveProject = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/projects/${project._id}`, { name, description });
      toast.success('Project updated');
      reload?.();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  const allMembers = [
    { user: project.owner, role: 'admin' },
    ...(project.members || []),
  ];

  return (
    <div className="max-w-2xl">
      <h1 className="mb-6 text-2xl font-bold">Project settings</h1>

      {isAdmin && (
        <form onSubmit={saveProject} className="card mb-6 space-y-4 p-6">
          <h2 className="font-semibold">General</h2>
          <div>
            <label className="mb-1 block text-sm font-medium">Project name</label>
            <input className="input-field" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Description</label>
            <textarea className="input-field" value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <button type="submit" className="btn-primary">Save changes</button>
        </form>
      )}

      <div className="card mb-6 p-6">
        <h2 className="mb-4 font-semibold">Team members</h2>
        <div className="space-y-3">
          {allMembers.map((m, i) => (
            <div key={i} className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Avatar user={m.user} />
                <div>
                  <p className="font-medium">{m.user?.name}</p>
                  <p className="text-xs text-slate-500">{m.user?.email}</p>
                </div>
              </div>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium capitalize">{m.role}</span>
            </div>
          ))}
        </div>
      </div>

      {isAdmin && (
        <form onSubmit={addMember} className="card space-y-4 p-6">
          <h2 className="font-semibold">Add member</h2>
          <p className="text-sm text-slate-500">User must already be registered on Jia</p>
          <div>
            <label className="mb-1 block text-sm font-medium">Email</label>
            <input type="email" className="input-field" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Role</label>
            <select className="input-field" value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="member">Member</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <button type="submit" className="btn-primary">Add member</button>
        </form>
      )}
    </div>
  );
}
