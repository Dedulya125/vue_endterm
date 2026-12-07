import 'dotenv/config';
import bcrypt from 'bcryptjs';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc.js';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import { PrismaClient } from '../src/generated/prisma/client.js';
import type { Priority, TaskStatus } from '../src/generated/prisma/enums.js';

dayjs.extend(utc);

const prisma = new PrismaClient({
  adapter: new PrismaBetterSqlite3({ url: process.env.DATABASE_URL ?? 'file:./dev.db' }),
});

const PEOPLE = [
  { key: 'admin', name: 'Admin', email: 'admin@taskbito.app', position: 'Moderator', role: 'ADMIN' as const },
  { key: 'darzhan', name: 'Darzhan Eduarduly', email: 'darzhan@taskbito.app', position: 'Shadow Fiend' },
  { key: 'nurbek', name: 'Nurbek Tazhenov', email: 'nurbek@taskbito.app', position: 'Vue Developer' },
  { key: 'zhannat', name: 'Zhannat Zholdasbayeva', email: 'zhannat@taskbito.app', position: null },
  { key: 'nursultan', name: 'Nursultan Maulen', email: 'nursultan@taskbito.app', position: 'Web Developer' },
  { key: 'alexandr', name: 'Alexandr Boyarchuk', email: 'alexandr@taskbito.app', position: 'System Engineer' },
  { key: 'aidana', name: 'Aidana Shynbulatova', email: 'aidana@taskbito.app', position: 'Information Systems Student, KBTU' },
  { key: 'kassymkhan', name: 'Kassymkhan Amangeldi', email: 'kassymkhan@taskbito.app', position: null },
  { key: 'amina', name: 'Amina Suleimenova', email: 'amina@taskbito.app', position: 'CX Community Manager at Higgsfield AI' },
  { key: 'zarina', name: 'Zarina Ospanova', email: 'zarina@taskbito.app', position: 'Kazakh-British Technical University' },
  { key: 'batyrlan', name: 'Batyrlan Sandibekuly', email: 'batyrlan@taskbito.app', position: 'Automation & Control Engineering Student' },
  { key: 'balym', name: 'Balym Sekenova', email: 'balym@taskbito.app', position: 'Data Analyst / Junior Data Engineer' },
];

type Who = 'd' | 'n' | 'dn';

const TASKS: { day: number; title: string; who: Who; priority: Priority; time?: [string, string]; status?: TaskStatus }[] = [
  { day: -95, title: 'Pick the project idea and scope', who: 'dn', priority: 'HIGH', time: ['10:00', '11:00'] },
  { day: -93, title: 'Set up the NestJS server', who: 'd', priority: 'MEDIUM', time: ['14:00', '16:00'] },
  { day: -92, title: 'Create the Vue app with Vite', who: 'n', priority: 'MEDIUM', time: ['15:00', '16:00'] },
  { day: -90, title: 'Add Tailwind and Ant Design Vue', who: 'n', priority: 'LOW', time: ['11:00', '12:00'] },
  { day: -88, title: 'Design the database schema', who: 'd', priority: 'HIGH', time: ['10:00', '12:30'] },
  { day: -86, title: 'Connect Prisma with SQLite', who: 'd', priority: 'MEDIUM', time: ['13:00', '14:30'] },
  { day: -84, title: 'Agree on the folder structure', who: 'dn', priority: 'LOW', time: ['18:00', '18:30'] },
  { day: -81, title: 'Register and login endpoints', who: 'd', priority: 'HIGH', time: ['10:00', '13:00'] },
  { day: -79, title: 'JWT guard and user roles', who: 'd', priority: 'HIGH', time: ['14:00', '16:00'] },
  { day: -77, title: 'Login and register pages', who: 'n', priority: 'HIGH', time: ['11:00', '14:00'] },
  { day: -75, title: 'Form validation on auth pages', who: 'n', priority: 'MEDIUM', time: ['15:00', '16:30'] },
  { day: -72, title: 'Protected routes in the router', who: 'n', priority: 'HIGH', time: ['10:00', '11:30'] },
  { day: -70, title: 'Auth store with Pinia', who: 'n', priority: 'MEDIUM', time: ['12:00', '13:00'] },
  { day: -67, title: 'Tasks CRUD API', who: 'd', priority: 'HIGH', time: ['10:00', '13:00'] },
  { day: -65, title: 'Search and filters for tasks', who: 'd', priority: 'MEDIUM', time: ['14:00', '15:30'] },
  { day: -63, title: 'Task list page with a table', who: 'n', priority: 'HIGH', time: ['10:00', '12:00'] },
  { day: -60, title: 'Task form in a modal', who: 'n', priority: 'MEDIUM', time: ['13:00', '15:00'] },
  { day: -58, title: 'Weekly sync', who: 'dn', priority: 'LOW', time: ['19:00', '19:30'] },
  { day: -55, title: 'Calendar week endpoint', who: 'd', priority: 'HIGH', time: ['10:00', '12:00'] },
  { day: -52, title: 'Weekly calendar view', who: 'n', priority: 'HIGH', time: ['11:00', '14:00'] },
  { day: -49, title: 'Week navigation', who: 'n', priority: 'MEDIUM', time: ['15:00', '16:00'] },
  { day: -46, title: 'Day page', who: 'n', priority: 'MEDIUM', time: ['10:00', '11:30'] },
  { day: -43, title: 'Seed three months of data', who: 'd', priority: 'MEDIUM', time: ['16:00', '17:00'] },
  { day: -40, title: 'Dashboard statistics endpoint', who: 'd', priority: 'HIGH', time: ['10:00', '12:30'] },
  { day: -37, title: 'Dashboard cards and timeline', who: 'n', priority: 'HIGH', time: ['11:00', '14:00'] },
  { day: -34, title: 'Charts on the overview tab', who: 'n', priority: 'MEDIUM', time: ['14:00', '16:00'] },
  { day: -31, title: 'Goals API', who: 'd', priority: 'MEDIUM', time: ['10:00', '11:30'] },
  { day: -28, title: 'Goals page', who: 'n', priority: 'MEDIUM', time: ['12:00', '14:00'] },
  { day: -25, title: 'Weekly sync', who: 'dn', priority: 'LOW', time: ['19:00', '19:30'] },
  { day: -22, title: 'Projects and teams API', who: 'd', priority: 'MEDIUM', time: ['10:00', '12:00'] },
  { day: -19, title: 'Board with drag and drop', who: 'n', priority: 'HIGH', time: ['13:00', '16:00'] },
  { day: -16, title: 'useRequest and useQueryFilters composables', who: 'n', priority: 'MEDIUM', time: ['10:00', '11:30'] },
  { day: -13, title: 'v-focus and v-click-outside directives', who: 'n', priority: 'LOW', time: ['15:00', '16:00'] },
  { day: -10, title: 'Users page and role change', who: 'd', priority: 'MEDIUM', time: ['11:00', '13:00'] },
  { day: -8, title: 'Swagger docs for the API', who: 'd', priority: 'LOW', time: ['14:00', '15:00'] },
  { day: -6, title: 'Loading and error states', who: 'n', priority: 'MEDIUM', time: ['10:00', '11:00'] },
  { day: -5, title: 'Fix chart tooltips', who: 'n', priority: 'LOW', time: ['16:00', '16:30'] },
  { day: -4, title: 'Remove unused endpoints', who: 'd', priority: 'LOW', time: ['12:00', '13:00'] },
  { day: -3, title: 'Empty states for lists', who: 'n', priority: 'MEDIUM', time: ['11:00', '12:00'], status: 'TODO' },
  { day: -3, title: 'Fix the team page error', who: 'd', priority: 'HIGH', time: ['15:00', '16:00'] },
  { day: -2, title: 'Fix bugs found in testing', who: 'dn', priority: 'HIGH', time: ['10:00', '13:00'], status: 'IN_PROGRESS' },
  { day: -1, title: 'Simplify the task table', who: 'n', priority: 'LOW', time: ['14:00', '15:00'] },
  { day: 0, title: 'Polish the task page', who: 'n', priority: 'MEDIUM', time: ['10:00', '12:00'], status: 'IN_PROGRESS' },
  { day: 0, title: 'Check API responses in Swagger', who: 'd', priority: 'MEDIUM', time: ['14:00', '15:00'] },
  { day: 0, title: 'Prepare demo data', who: 'dn', priority: 'MEDIUM', time: ['17:00', '18:00'] },
  { day: 1, title: 'Rehearse the defense', who: 'dn', priority: 'HIGH', time: ['15:00', '16:30'] },
  { day: 2, title: 'Project defense', who: 'dn', priority: 'HIGH', time: ['10:00', '11:00'] },
  { day: 6, title: 'Deploy the server', who: 'd', priority: 'LOW' },
  { day: 10, title: 'Write the README', who: 'n', priority: 'LOW' },
];

const GOALS: { who: 'd' | 'n'; title: string; monthsAgo?: number; done: boolean }[] = [
  { who: 'd', title: 'Finish the Taskbito backend', done: false },
  { who: 'd', title: 'Learn NestJS and Prisma', done: true },
  { who: 'n', title: 'Finish the Taskbito frontend', done: false },
  { who: 'n', title: 'Get comfortable with Vue 3 and Pinia', done: true },
  { who: 'd', monthsAgo: 3, title: 'Set up the server and database', done: true },
  { who: 'd', monthsAgo: 2, title: 'Finish auth and tasks API', done: true },
  { who: 'd', monthsAgo: 1, title: 'Calendar and dashboard endpoints', done: true },
  { who: 'd', monthsAgo: 0, title: 'Pass the project defense', done: false },
  { who: 'n', monthsAgo: 3, title: 'Build the auth pages', done: true },
  { who: 'n', monthsAgo: 2, title: 'Finish task list and calendar', done: true },
  { who: 'n', monthsAgo: 1, title: 'Dashboard and charts', done: false },
  { who: 'n', monthsAgo: 0, title: 'Polish the UI before the defense', done: false },
];

async function main() {
  await prisma.activity.deleteMany();
  await prisma.goal.deleteMany();
  await prisma.task.deleteMany();
  await prisma.project.deleteMany();
  await prisma.team.deleteMany();
  await prisma.user.deleteMany();

  const today = dayjs.utc(dayjs().format('YYYY-MM-DD'));
  const now = dayjs();
  const passwordHash = await bcrypt.hash('password123', 10);

  const users: Record<string, { id: number }> = {};
  for (const { key, ...person } of PEOPLE) {
    users[key] = await prisma.user.create({ data: { ...person, passwordHash, createdAt: today.subtract(100, 'day').toDate() } });
  }
  const darzhan = users.darzhan.id;
  const nurbek = users.nurbek.id;
  const people = (who: Who) => (who === 'dn' ? [darzhan, nurbek] : who === 'd' ? [darzhan] : [nurbek]);

  const team = await prisma.team.create({
    data: { name: 'Vue', members: { connect: [{ id: darzhan }, { id: nurbek }] } },
  });
  const project = await prisma.project.create({
    data: { name: 'Final', teamId: team.id, ownerId: users.admin.id },
  });

  for (const item of TASKS) {
    const date = today.add(item.day, 'day');
    const status = item.status ?? (item.day < 0 ? 'DONE' : 'TODO');
    const assignees = people(item.who);
    const creatorId = assignees[0];
    const createdAt = date.subtract(3, 'day').hour(9);
    const doneAt = date.hour(Number((item.time?.[1] ?? '18:00').slice(0, 2)));
    const completedAt = status === 'DONE' ? (doneAt.isAfter(now) ? now : doneAt) : null;

    const task = await prisma.task.create({
      data: {
        title: item.title,
        status,
        priority: item.priority,
        date: date.toDate(),
        startTime: item.time?.[0] ?? null,
        endTime: item.time?.[1] ?? null,
        completedAt: completedAt?.toDate() ?? null,
        createdAt: createdAt.toDate(),
        updatedAt: (completedAt ?? createdAt).toDate(),
        projectId: project.id,
        creatorId,
        assignees: { connect: assignees.map((id) => ({ id })) },
      },
    });

    await prisma.activity.create({
      data: { action: 'created', message: `created “${task.title}”`, userId: creatorId, taskId: task.id, createdAt: createdAt.toDate() },
    });
    if (completedAt) {
      await prisma.activity.create({
        data: { action: 'completed', message: `completed “${task.title}”`, userId: assignees[assignees.length - 1], taskId: task.id, createdAt: completedAt.toDate() },
      });
    }
  }

  for (const goal of GOALS) {
    const month = today.subtract(goal.monthsAgo ?? 0, 'month');
    await prisma.goal.create({
      data: {
        title: goal.title,
        period: goal.monthsAgo === undefined ? 'YEAR' : 'MONTH',
        year: month.year(),
        month: goal.monthsAgo === undefined ? null : month.month() + 1,
        done: goal.done,
        userId: goal.who === 'd' ? darzhan : nurbek,
      },
    });
  }

  console.log(`Seeded ${PEOPLE.length} users, 1 team, 1 project, ${TASKS.length} tasks, ${GOALS.length} goals`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
