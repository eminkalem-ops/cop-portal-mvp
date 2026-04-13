import express from 'express';
import { z } from 'zod';
import { prisma } from '../db.js';
import { requireAuth, requireAdmin, requireCountry } from '../middleware/auth.js';
import { adminDecision, createMeetingRequest, targetDecision } from '../services/meetingService.js';

const router = express.Router();
router.use(requireAuth);

router.post('/', requireCountry, async (req, res) => {
  const schema = z.object({ slotId: z.string().min(1), targetId: z.string().min(1), requesterNote: z.string().max(500).optional() });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid meeting request payload.' });
  }

  const activeEvent = await prisma.event.findFirst({ where: { isActive: true } });
  if (!activeEvent) {
    return res.status(404).json({ error: 'No active event found.' });
  }

  try {
    const meeting = await createMeetingRequest({
      eventId: activeEvent.id,
      slotId: parsed.data.slotId,
      requesterId: req.session.user.id,
      targetId: parsed.data.targetId,
      requesterNote: parsed.data.requesterNote
    });

    res.status(201).json(meeting);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.post('/:id/target-decision', requireCountry, async (req, res) => {
  const schema = z.object({ approve: z.boolean() });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid decision payload.' });
  }

  try {
    const updated = await targetDecision({
      meetingId: req.params.id,
      actorUserId: req.session.user.id,
      approve: parsed.data.approve
    });
    res.json(updated);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.post('/:id/admin-decision', requireAdmin, async (req, res) => {
  const schema = z.object({ approve: z.boolean() });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid decision payload.' });
  }

  try {
    const updated = await adminDecision({
      meetingId: req.params.id,
      approve: parsed.data.approve
    });
    res.json(updated);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

export default router;
