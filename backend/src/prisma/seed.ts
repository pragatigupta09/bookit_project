import { prisma } from '../prismaClient';

async function main() {
  await prisma.booking.deleteMany();
  await prisma.slot.deleteMany();
  await prisma.experience.deleteMany();
  await prisma.promo.deleteMany();

  const exp1 = await prisma.experience.create({
    data: {
      title: 'Sunset Kayak Tour',
      slug: 'sunset-kayak-tour',
      description: '2-hour guided kayak across the bay at sunset.',
      priceCents: 2500,
      currency: 'INR',
      imageUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e',
      location: 'Bay Area'
    }
  });

  const exp2 = await prisma.experience.create({
    data: {
      title: 'Heritage Food Walk',
      slug: 'heritage-food-walk',
      description: 'Taste local street foods across the old town.',
      priceCents: 1500,
      currency: 'INR',
      imageUrl: 'https://images.unsplash.com/photo-1541542684-9a6b6b0b3f2b',
      location: 'Old Town'
    }
  });

  const now = new Date();
  for (let i = 1; i <= 10; i++) {
    const d = new Date(now);
    d.setDate(now.getDate() + i);
    d.setHours(17, 0, 0, 0);
    await prisma.slot.create({
      data: {
        experienceId: exp1.id,
        date: d,
        capacity: 10 + (i % 3) * 5,
        priceCents: 2500
      }
    });
  }

  for (let i = 1; i <= 8; i++) {
    const d = new Date(now);
    d.setDate(now.getDate() + i);
    d.setHours(11, 0, 0, 0);
    await prisma.slot.create({
      data: {
        experienceId: exp2.id,
        date: d,
        capacity: 8 + (i % 2) * 4,
        priceCents: 1500
      }
    });
  }

  await prisma.promo.createMany({
    data: [
      { code: 'SAVE10', type: 'PERCENT', amount: 10 },
      { code: 'FLAT100', type: 'FLAT', amount: 100 }
    ]
  });

  console.log('Seed finished');
}

main().catch(e => {
  console.error(e);
  process.exit(1);
}).finally(async () => {
  await prisma.$disconnect();
});
