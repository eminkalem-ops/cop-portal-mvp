import express from 'express';
import { prisma } from '../db.js';
import { requireAuth, requireCountry } from '../middleware/auth.js';

const router = express.Router();
router.use(requireAuth, requireCountry);

router.get('/dashboard', async (req, res) => {
  const activeEvent = await prisma.event.findFirst({ where: { isActive: true } });
  if (!activeEvent) {
    return res.status(404).json({ error: 'No active event found.' });
  }

  const [documents, announcements, sentRequests, incomingRequests, confirmedMeetings, slots, countries] = await Promise.all([
    prisma.document.findMany({
      where: {
        eventId: activeEvent.id,
        OR: [
          { isGlobal: true },
          { accesses: { some: { userId: req.session.user.id } } }
        ]
      },
      orderBy: { createdAt: 'desc' }
    }),
    prisma.announcement.findMany({ where: { eventId: activeEvent.id }, orderBy: { createdAt: 'desc' } }),
    prisma.meeting.findMany({
      where: { requesterId: req.session.user.id, eventId: activeEvent.id },
      include: { target: true, slot: true },
      orderBy: { createdAt: 'desc' }
    }),
    prisma.meeting.findMany({
      where: { targetId: req.session.user.id, eventId: activeEvent.id },
      include: { requester: true, slot: true },
      orderBy: { createdAt: 'desc' }
    }),
    prisma.meeting.findMany({
      where: {
        eventId: activeEvent.id,
        status: 'CONFIRMED',
        OR: [{ requesterId: req.session.user.id }, { targetId: req.session.user.id }]
      },
      include: { requester: true, target: true, slot: true },
      orderBy: { slot: { startTime: 'asc' } }
    }),
    prisma.meetingSlot.findMany({ where: { eventId: activeEvent.id }, orderBy: { startTime: 'asc' } }),
    prisma.user.findMany({ where: { role: 'COUNTRY' }, select: { id: true, displayName: true, countryCode: true } })
  ]);

  res.json({
    event: activeEvent,
    user: req.session.user,
    documents,
    announcements,
    sentRequests,
    incomingRequests,
    confirmedMeetings,
    slots,
    countries
  });
});

export default router;
