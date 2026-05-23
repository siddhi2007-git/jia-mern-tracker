import 'dotenv/config';
import mongoose from 'mongoose';
import User from './models/User.js';
import Project from './models/Project.js';
import Issue from './models/Issue.js';
import Sprint from './models/Sprint.js';
import connectDB from './config/db.js';

const seed = async () => {
  await connectDB();
  await Promise.all([User.deleteMany(), Project.deleteMany(), Issue.deleteMany(), Sprint.deleteMany()]);

  const admin = await User.create({
    name: 'Demo Admin',
    email: 'admin@jia.dev',
    password: 'demo123',
  });
  const member = await User.create({
    name: 'Demo Member',
    email: 'member@jia.dev',
    password: 'demo123',
  });

  const project = await Project.create({
    name: 'Website Redesign',
    key: 'WEB',
    description: 'Agile sprint for the marketing site refresh',
    owner: admin._id,
    members: [{ user: member._id, role: 'member' }],
    issueCounter: 5,
  });

  const sprint = await Sprint.create({
    project: project._id,
    name: 'Sprint 1',
    goal: 'Ship landing page and auth flow',
    status: 'active',
    startDate: new Date(),
    endDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
  });

  const issues = [
    { n: 1, title: 'Design homepage mockup', type: 'story', priority: 'high', status: 'done', sprint: sprint._id },
    { n: 2, title: 'Implement login API', type: 'task', priority: 'high', status: 'in_progress', sprint: sprint._id, assignee: member._id },
    { n: 3, title: 'Fix navbar overlap on mobile', type: 'bug', priority: 'medium', status: 'in_review', sprint: sprint._id },
    { n: 4, title: 'Set up CI pipeline', type: 'task', priority: 'low', status: 'todo', sprint: sprint._id },
    { n: 5, title: 'Write API documentation', type: 'task', priority: 'medium', status: 'backlog', sprint: null },
  ];

  for (const i of issues) {
    await Issue.create({
      project: project._id,
      issueNumber: i.n,
      title: i.title,
      type: i.type,
      priority: i.priority,
      status: i.status,
      sprint: i.sprint,
      assignee: i.assignee || null,
      reporter: admin._id,
      boardOrder: i.n,
    });
  }

  console.log('Seed complete!');
  console.log('Admin: admin@jia.dev / demo123');
  console.log('Member: member@jia.dev / demo123');
  process.exit(0);
};

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
