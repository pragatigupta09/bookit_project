"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const prismaClient_1 = require("../prismaClient");
const zod_1 = require("zod");
const router = (0, express_1.Router)();
const validateSchema = zod_1.z.object({
    code: zod_1.z.string(),
    totalCents: zod_1.z.number().nonnegative()
});
router.post('/validate', async (req, res) => {
    try {
        const parsed = validateSchema.parse(req.body);
        const { code, totalCents } = parsed;
        const promo = await prismaClient_1.prisma.promo.findUnique({ where: { code } });
        if (!promo)
            return res.json({ valid: false, error: 'Invalid code' });
        if (promo.expiresAt && promo.expiresAt < new Date()) {
            return res.json({ valid: false, error: 'Expired' });
        }
        let discount = 0;
        if (promo.type === 'PERCENT') {
            discount = Math.floor((promo.amount / 100) * totalCents);
        }
        else {
            discount = promo.amount;
        }
        if (discount > totalCents)
            discount = totalCents;
        res.json({
            valid: true,
            discountCents: discount,
            newTotalCents: totalCents - discount
        });
    }
    catch (err) {
        console.error(err);
        res.status(400).json({ valid: false, error: 'Invalid payload' });
    }
});
exports.default = router;
