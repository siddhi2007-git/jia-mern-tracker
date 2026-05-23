export const BOARD_COLUMNS = [
  { id: 'todo', label: 'To Do', color: 'bg-slate-100' },
  { id: 'in_progress', label: 'In Progress', color: 'bg-blue-50' },
  { id: 'in_review', label: 'In Review', color: 'bg-amber-50' },
  { id: 'done', label: 'Done', color: 'bg-emerald-50' },
];

export const ISSUE_TYPES = [
  { value: 'task', label: 'Task', icon: '✓', color: 'text-blue-600 bg-blue-50' },
  { value: 'bug', label: 'Bug', icon: '🐛', color: 'text-red-600 bg-red-50' },
  { value: 'story', label: 'Story', icon: '📖', color: 'text-green-600 bg-green-50' },
];

export const PRIORITIES = [
  { value: 'low', label: 'Low', color: 'bg-slate-100 text-slate-600' },
  { value: 'medium', label: 'Medium', color: 'bg-blue-100 text-blue-700' },
  { value: 'high', label: 'High', color: 'bg-orange-100 text-orange-700' },
  { value: 'critical', label: 'Critical', color: 'bg-red-100 text-red-700' },
];

export const getTypeMeta = (type) => ISSUE_TYPES.find((t) => t.value === type) || ISSUE_TYPES[0];
export const getPriorityMeta = (p) => PRIORITIES.find((x) => x.value === p) || PRIORITIES[1];
