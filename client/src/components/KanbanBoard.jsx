import { useState } from 'react';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
} from '@dnd-kit/core';
import toast from 'react-hot-toast';
import api from '../api/client';
import { BOARD_COLUMNS } from '../utils/constants';
import KanbanColumn from './KanbanColumn';
import IssueCard from './IssueCard';

export default function KanbanBoard({ issues, projectId, onUpdate }) {
  const [activeIssue, setActiveIssue] = useState(null);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));

  const boardIssues = issues.filter((i) => i.status !== 'backlog' && (!i.sprint || i.sprint?.status === 'active' || typeof i.sprint === 'string'));

  const getColumnIssues = (status) =>
    boardIssues
      .filter((i) => i.status === status)
      .sort((a, b) => (a.boardOrder || 0) - (b.boardOrder || 0));

  const handleDragEnd = async (event) => {
    const { active, over } = event;
    setActiveIssue(null);
    if (!over) return;

    const issueId = active.id;
    const newStatus = over.id;
    const issue = issues.find((i) => i._id === issueId);
    if (!issue || issue.status === newStatus) return;

    try {
      const { data } = await api.patch(`/issues/${issueId}/status`, { status: newStatus });
      onUpdate(data);
      toast.success(`Moved to ${BOARD_COLUMNS.find((c) => c.id === newStatus)?.label}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to move issue');
    }
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={(e) => setActiveIssue(issues.find((i) => i._id === e.active.id))}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-4 overflow-x-auto pb-4">
        {BOARD_COLUMNS.map((col) => (
          <KanbanColumn
            key={col.id}
            column={col}
            issues={getColumnIssues(col.id)}
            projectId={projectId}
          />
        ))}
      </div>
      <DragOverlay>
        {activeIssue ? (
          <div className="w-72 rotate-2 opacity-90">
            <IssueCard issue={activeIssue} projectId={projectId} />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
