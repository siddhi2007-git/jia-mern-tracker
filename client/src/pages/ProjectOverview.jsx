import { Link, useOutletContext } from 'react-router-dom';
import { BOARD_COLUMNS } from '../utils/constants';

export default function ProjectOverview() {
  const { project, activeSprint } = useOutletContext();

  const statusMap = Object.fromEntries(
    (project.issuesByStatus || []).map((s) => [s._id, s.count])
  );

  return (
    <div>
      <h1 className="mb-2 text-2xl font-bold text-slate-900">Project overview</h1>
      <p className="mb-8 text-slate-500">{project.description || 'No description'}</p>

      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card p-4">
          <p className="text-sm text-slate-500">Total issues</p>
          <p className="text-3xl font-bold text-slate-900">{project.issueCount || 0}</p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-slate-500">Sprints</p>
          <p className="text-3xl font-bold text-slate-900">{project.sprintCount || 0}</p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-slate-500">Your role</p>
          <p className="text-lg font-semibold capitalize text-jia-700">{project.currentUserRole}</p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-slate-500">Active sprint</p>
          <p className="text-lg font-semibold text-slate-900">
            {activeSprint ? activeSprint.name : 'None'}
          </p>
        </div>
      </div>

      <div className="mb-8">
        <h2 className="mb-4 text-lg font-semibold">Issues by status</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {[
            { id: 'backlog', label: 'Backlog' },
            ...BOARD_COLUMNS,
          ].map((col) => (
            <div key={col.id} className="card p-4 text-center">
              <p className="text-2xl font-bold text-jia-600">{statusMap[col.id] || 0}</p>
              <p className="text-sm text-slate-500">{col.label}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link to={`/projects/${project._id}/board`} className="btn-primary">Open board</Link>
        <Link to={`/projects/${project._id}/backlog`} className="btn-secondary">View backlog</Link>
        <Link to={`/projects/${project._id}/sprints`} className="btn-secondary">Manage sprints</Link>
      </div>
    </div>
  );
}
