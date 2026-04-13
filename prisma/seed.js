import bcrypt from 'bcrypt';
import { PrismaClient, Role } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  await prisma.documentAccess.deleteMany();
  await prisma.document.deleteMany();
  await prisma.announcement.deleteMany();
  await prisma.meeting.deleteMany();
  await prisma.meetingSlot.deleteMany();
  await prisma.user.deleteMany();
  await prisma.event.deleteMany();

  const passwordHash = await bcrypt.hash('password123', 10);

  const event = await prisma.event.create({
    data: {
      slug: 'cop31-simulation',
      title: 'COP31 Simulation',
      description: 'MVP seed event for bilateral negotiation scheduling.',
      isActive: true
    }
  });

  const start = new Date('2026-11-10T14:00:00.000Z');
  const slots = [];
  for (let i = 0; i < 6; i += 1) {
    const slotStart = new Date(start.getTime() + i * 10 * 60 * 1000);
    const slotEnd = new Date(start.getTime() + (i + 1) * 10 * 60 * 1000);
    slots.push({ eventId: event.id, startTime: slotStart, endTime: slotEnd });
  }
  await prisma.meetingSlot.createMany({ data: slots });

  const countries = [
    ['usa', 'United States', 'USA'],
    ['china', 'China', 'CHN'],
    ['russia', 'Russia', 'RUS'],
    ['turkiye', 'Türkiye', 'TUR'],
    ['nigeria', 'Nigeria', 'NGA'],
    ['germany', 'Germany', 'DEU'],
    ['brazil', 'Brazil', 'BRA'],
    ['france', 'France', 'FRA'],
    ['india', 'India', 'IND'],
    ['japan', 'Japan', 'JPN'],
    ['mexico', 'Mexico', 'MEX'],
    ['saudi', 'Saudi Arabia', 'SAU'],
    ['southafrica', 'South Africa', 'ZAF']
  ];

  await prisma.user.create({
    data: {
      username: 'admin',
      displayName: 'Presidency Admin',
      passwordHash,
      role: Role.ADMIN
    }
  });

  const createdCountries = [];
  for (const [username, displayName, countryCode] of countries) {
    const user = await prisma.user.create({
      data: { username, displayName, countryCode, passwordHash, role: Role.COUNTRY }
    });
    createdCountries.push(user);
  }

  await prisma.announcement.create({
    data: {
      eventId: event.id,
      title: 'Welcome to the portal',
      body: 'All delegations must review their toolkit and use the portal for bilateral scheduling.'
    }
  });

  await prisma.document.create({
    data: {
      eventId: event.id,
      title: 'General Toolkit',
      description: 'Portal-wide shared simulation packet',
      fileUrl: 'https://example.com/toolkit.pdf',
      isGlobal: true
    }
  });

  const usa = createdCountries.find((u) => u.username === 'usa');
  if (usa) {
    await prisma.document.create({
      data: {
        eventId: event.id,
        title: 'USA Position Brief',
        description: 'Country-specific scenario brief',
        fileUrl: 'https://example.com/usa-brief.pdf',
        isGlobal: false,
        accesses: {
          create: [{ userId: usa.id }]
        }
      }
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
