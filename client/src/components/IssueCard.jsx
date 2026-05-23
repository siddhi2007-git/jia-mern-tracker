import { useDraggable } from '@dnd-kit/core';
import { Link } from 'react-router-dom';
import Avatar from './Avatar';
import { getPriorityMeta, getTypeMeta } from '../utils/constants';

export default function IssueCard({ issue, projectId }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: issue._id,
    data: { issue },
  });

  const style = transform
    ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` }
    : undefined;

  const typeMeta = getTypeMeta(issue.type);
  const priorityMeta = getPriorityMeta(issue.priority);

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`card cursor-grab p-3 active:cursor-grabbing ${isDragging ? 'opacity-50 shadow-lg ring-2 ring-jia-500' : ''}`}
      {...listeners}
      {...attributes}
    >
      <div className="mb-2 flex items-start justify-between gap-2">
        <span className={`rounded px-1.5 py-0.5 text-xs font-medium ${typeMeta.color}`}>
          {typeMeta.icon} {typeMeta.label}
        </span>
        <span className={`rounded px-1.5 py-0.5 text-xs font-medium ${priorityMeta.color}`}>
          {priorityMeta.label}
        </span>
      </div>
      <Link
        to={`/projects/${projectId}/issues/${issue._id}`}
        className="mb-2 block text-sm font-medium text-slate-800 hover:text-jia-600"
        onClick={(e) => e.stopPropagation()}
      >
        {issue.title}
      </Link>
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-jia-600">{issue.key}</span>
        {issue.assignee && <Avatar user={issue.assignee} size="sm" />}
      </div>
    </div>
  );
}
