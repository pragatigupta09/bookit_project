import { Router, Request, Response } from 'express';
import { prisma } from '../prismaClient';
import { z } from 'zod';

const router = Router();

const bookingSchema = z.object({
  slotId: z.number(),
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional(),
  qty: z.number().min(1),
  promoCode: z.string().optional()
});

// POST /bookings
router.post('/', async (req: Request, res: Response) => {
  try {
    const data = bookingSchema.parse(req.body);
    const qty = data.qty;

    const booking = await prisma.$transaction(async (tx) => {
      const slots = await tx.$queryRaw<Array<any>>`
        SELECT * FROM "Slot" WHERE id = ${data.slotId} FOR UPDATE
      `;
      const slotRow = slots[0];
      if (!slotRow) throw { status: 404, message: 'Slot not found' };

      const available = slotRow.capacity - slotRow.bookedCount;
      if (available < qty) throw { status: 400, message: 'Not enough seats', available };

      const exp = await tx.experience.findUnique({ where: { id: slotRow.experienceId } });
      if (!exp) throw { status: 404, message: 'Experience not found' };

      const priceCents = slotRow.priceCents ?? exp.priceCents;
      let totalCents = priceCents * qty;
      let discount = 0;

      if (data.promoCode) {
        const promo = await tx.promo.findUnique({ where: { code: data.promoCode } });
        if (!promo) throw { status: 400, message: 'Invalid promo code' };
        if (promo.expiresAt && promo.expiresAt < new Date())
          throw { status: 400, message: 'Promo expired' };

        if (promo.type === 'PERCENT') {
          discount = Math.floor((promo.amount / 100) * totalCents);
        } else {
          discount = promo.amount;
        }
        if (discount > totalCents) discount = totalCents;
        totalCents = totalCents - discount;
      }

      const b = await tx.booking.create({
        data: {
          slotId: data.slotId,
          name: data.name,
          email: data.email,
          phone: data.phone,
          qty,
          totalCents,
          promoCode: data.promoCode
        }
      });

      await tx.slot.update({
        where: { id: data.slotId },
        data: { bookedCount: { increment: qty } }
      });

      return b;
    });

    res.status(201).json({
      bookingId: booking.id,
      status: booking.status,
      totalCents: booking.totalCents
    });
  } catch (err: any) {
    console.error(err);
    if (err?.status)
      return res.status(err.status).json({ error: err.message, available: err.available });
    if (err?.issues)
      return res.status(400).json({ error: 'Validation error', issues: err.issues });
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /bookings/:id
router.get('/:id', async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) return res.status(400).json({ error: 'Invalid id' });

  try {
    const b = await prisma.booking.findUnique({
      where: { id },
      include: { slot: { include: { experience: true } } }
    });
    if (!b) return res.status(404).json({ error: 'Not found' });
    res.json(b);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
