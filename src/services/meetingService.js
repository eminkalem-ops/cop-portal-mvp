import { MeetingStatus } from '@prisma/client';
import { prisma } from '../db.js';

const ACTIVE_STATUSES = [
  MeetingStatus.PENDING_TARGET_APPROVAL,
  MeetingStatus.PENDING_ADMIN_APPROVAL,
  MeetingStatus.CONFIRMED
];

export async function validateSlotAvailability({ slotId, requesterId, targetId, excludeMeetingId }) {
  const whereBase = {
    slotId,
    status: { in: ACTIVE_STATUSES },
    ...(excludeMeetingId ? { id: { not: excludeMeetingId } } : {})
  };

  const [requesterConflict, targetConflict] = await Promise.all([
    prisma.meeting.findFirst({
      where: {
        ...whereBase,
        OR: [{ requesterId }, { targetId: requesterId }]
      }
    }),
    prisma.meeting.findFirst({
      where: {
        ...whereBase,
        OR: [{ requesterId: targetId }, { targetId }]
      }
    })
  ]);

  if (requesterConflict) {
    throw new Error('Requesting country already has an active meeting in this slot.');
  }

  if (targetConflict) {
    throw new Error('Target country already has an active meeting in this slot.');
  }
}

export async function createMeetingRequest({ eventId, slotId, requesterId, targetId, requesterNote }) {
  if (requesterId === targetId) {
    throw new Error('A country cannot request a meeting with itself.');
  }

  await validateSlotAvailability({ slotId, requesterId, targetId });

  return prisma.meeting.create({
    data: {
      eventId,
      slotId,
      requesterId,
      targetId,
      requesterNote,
      status: MeetingStatus.PENDING_TARGET_APPROVAL
    }
  });
}

export async function targetDecision({ meetingId, actorUserId, approve }) {
  const meeting = await prisma.meeting.findUnique({ where: { id: meetingId } });

  if (!meeting) {
    throw new Error('Meeting request not found.');
  }

  if (meeting.targetId !== actorUserId) {
    throw new Error('Only the target country can respond to this request.');
  }

  if (meeting.status !== MeetingStatus.PENDING_TARGET_APPROVAL) {
    throw new Error('This meeting is not waiting for target approval.');
  }

  if (approve) {
    await validateSlotAvailability({
      slotId: meeting.slotId,
      requesterId: meeting.requesterId,
      targetId: meeting.targetId,
      excludeMeetingId: meeting.id
    });
  }

  return prisma.meeting.update({
    where: { id: meetingId },
    data: {
      status: approve ? MeetingStatus.PENDING_ADMIN_APPROVAL : MeetingStatus.REJECTED_BY_TARGET,
      targetDecisionAt: new Date()
    }
  });
}

export async function adminDecision({ meetingId, approve }) {
  const meeting = await prisma.meeting.findUnique({ where: { id: meetingId } });

  if (!meeting) {
    throw new Error('Meeting request not found.');
  }

  if (meeting.status !== MeetingStatus.PENDING_ADMIN_APPROVAL) {
    throw new Error('This meeting is not waiting for admin approval.');
  }

  if (approve) {
    await validateSlotAvailability({
      slotId: meeting.slotId,
      requesterId: meeting.requesterId,
      targetId: meeting.targetId,
      excludeMeetingId: meeting.id
    });
  }

  return prisma.meeting.update({
    where: { id: meetingId },
    data: {
      status: approve ? MeetingStatus.CONFIRMED : MeetingStatus.REJECTED_BY_ADMIN,
      adminDecisionAt: new Date()
    }
  });
}
