import mongoose from 'mongoose';

const ISSUE_TYPES = ['task', 'bug', 'story'];
const PRIORITIES = ['low', 'medium', 'high', 'critical'];
const STATUSES = ['backlog', 'todo', 'in_progress', 'in_review', 'done'];

const issueSchema = new mongoose.Schema(
  {
    project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
    issueNumber: { type: Number, required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    type: { type: String, enum: ISSUE_TYPES, default: 'task' },
    priority: { type: String, enum: PRIORITIES, default: 'medium' },
    status: { type: String, enum: STATUSES, default: 'backlog' },
    assignee: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    reporter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    sprint: { type: mongoose.Schema.Types.ObjectId, ref: 'Sprint', default: null },
    boardOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

issueSchema.index({ project: 1, issueNumber: 1 }, { unique: true });

issueSchema.virtual('key').get(function () {
  return this._projectKey ? `${this._projectKey}-${this.issueNumber}` : null;
});

issueSchema.set('toJSON', { virtuals: true });
issueSchema.set('toObject', { virtuals: true });

export { ISSUE_TYPES, PRIORITIES, STATUSES };
const Issue = mongoose.model('Issue', issueSchema);
export default Issue;
