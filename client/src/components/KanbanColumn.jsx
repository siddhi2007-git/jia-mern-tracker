import { useDroppable } from '@dnd-kit/core';
import IssueCard from './IssueCard';

export default function KanbanColumn({ column, issues, projectId }) {
  const { setNodeRef, isOver } = useDroppable({ id: column.id });

  return (
    <div className="flex w-72 shrink-0 flex-col">
      <div className={`mb-3 rounded-lg px-3 py-2 ${column.color}`}>
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-700">{column.label}</h3>
          <span className="rounded-full bg-white/80 px-2 py-0.5 text-xs font-medium text-slate-600">
            {issues.length}
          </span>
        </div>
      </div>
      <div
        ref={setNodeRef}
        className={`flex min-h-[200px] flex-1 flex-col gap-2 rounded-lg p-2 transition ${
          isOver ? 'bg-jia-50 ring-2 ring-jia-300' : 'bg-slate-100/60'
        }`}
      >
        {issues.map((issue) => (
          <IssueCard key={issue._id} issue={issue} projectId={projectId} />
        ))}
      </div>
    </div>
  );
}
