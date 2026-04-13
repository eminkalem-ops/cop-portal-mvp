import express from 'express';
import { z } from 'zod';
import { prisma } from '../db.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = express.Router();
router.use(requireAuth, requireAdmin);

router.get('/dashboard', async (_req, res) => {
  const activeEvent = await prisma.event.findFirst({ where: { isActive: true } });
  if (!activeEvent) {
    return res.status(404).json({ error: 'No active event found.' });
  }

  const [users, meetings, documents, announcements, slots] = await Promise.all([
    prisma.user.findMany({ orderBy: [{ role: 'asc' }, { displayName: 'asc' }] }),
    prisma.meeting.findMany({
      where: { eventId: activeEvent.id },
      include: { requester: true, target: true, slot: true },
      orderBy: [{ status: 'asc' }, { createdAt: 'desc' }]
    }),
    prisma.document.findMany({ where: { eventId: activeEvent.id }, orderBy: { createdAt: 'desc' } }),
    prisma.announcement.findMany({ where: { eventId: activeEvent.id }, orderBy: { createdAt: 'desc' } }),
    prisma.meetingSlot.findMany({ where: { eventId: activeEvent.id }, orderBy: { startTime: 'asc' } })
  ]);

  res.json({ activeEvent, users, meetings, documents, announcements, slots });
});

router.post('/announcements', async (req, res) => {
  const activeEvent = await prisma.event.findFirst({ where: { isActive: true } });
  if (!activeEvent) {
    return res.status(404).json({ error: 'No active event found.' });
  }

  const schema = z.object({ title: z.string().min(1), body: z.string().min(1) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid announcement payload.' });
  }

  const announcement = await prisma.announcement.create({
    data: { ...parsed.data, eventId: activeEvent.id }
  });

  res.status(201).json(announcement);
});

router.post('/documents', async (req, res) => {
  const activeEvent = await prisma.event.findFirst({ where: { isActive: true } });
  if (!activeEvent) {
    return res.status(404).json({ error: 'No active event found.' });
  }

  const schema = z.object({
    title: z.string().min(1),
    description: z.string().optional(),
    fileUrl: z.string().url(),
    isGlobal: z.boolean().default(false),
    userIds: z.array(z.string()).optional()
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid document payload.' });
  }

  const { userIds = [], ...documentData } = parsed.data;
  const document = await prisma.document.create({
    data: {
      ...documentData,
      eventId: activeEvent.id,
      accesses: documentData.isGlobal
        ? undefined
        : {
            create: userIds.map((userId) => ({ userId }))
          }
    },
    include: { accesses: true }
  });

  res.status(201).json(document);
});

export default router;
