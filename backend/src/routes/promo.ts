import { Router, Request, Response } from 'express';
import { prisma } from '../prismaClient';
import { z } from 'zod';

const router = Router();

const validateSchema = z.object({
  code: z.string(),
  totalCents: z.number().nonnegative()
});

router.post('/validate', async (req: Request, res: Response) => {
  try {
    const parsed = validateSchema.parse(req.body);
    const { code, totalCents } = parsed;

    const promo = await prisma.promo.findUnique({ where: { code } });
    if (!promo) return res.json({ valid: false, error: 'Invalid code' });

    if (promo.expiresAt && promo.expiresAt < new Date()) {
      return res.json({ valid: false, error: 'Expired' });
    }

    let discount = 0;
    if (promo.type === 'PERCENT') {
      discount = Math.floor((promo.amount / 100) * totalCents);
    } else {
      discount = promo.amount;
    }
    if (discount > totalCents) discount = totalCents;

    res.json({
      valid: true,
      discountCents: discount,
      newTotalCents: totalCents - discount
    });
  } catch (err) {
    console.error(err);
    res.status(400).json({ valid: false, error: 'Invalid payload' });
  }
});

export default router;
