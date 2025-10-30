"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const prismaClient_1 = require("../prismaClient");
const router = (0, express_1.Router)();
router.get('/', async (req, res) => {
    try {
        const experiences = await prismaClient_1.prisma.experience.findMany({
            select: {
                id: true,
                title: true,
                slug: true,
                description: true,
                priceCents: true,
                currency: true,
                imageUrl: true,
                location: true
            },
            orderBy: { createdAt: 'desc' }
        });
        res.json(experiences);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});
router.get('/:id', async (req, res) => {
    const id = Number(req.params.id);
    if (Number.isNaN(id))
        return res.status(400).json({ error: 'Invalid id' });
    try {
        const exp = await prismaClient_1.prisma.experience.findUnique({
            where: { id },
            include: {
                slots: {
                    orderBy: { date: 'asc' }
                }
            }
        });
        if (!exp)
            return res.status(404).json({ error: 'Not found' });
        const slots = exp.slots.map((s) => ({
            id: s.id,
            date: s.date,
            capacity: s.capacity,
            bookedCount: s.bookedCount,
            available: s.capacity - s.bookedCount,
            priceCents: s.priceCents ?? exp.priceCents
        }));
        res.json({ ...exp, slots });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});
exports.default = router;
