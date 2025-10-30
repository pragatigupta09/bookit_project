import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import experiencesRouter from './routes/experiences';
import bookingsRouter from './routes/bookings';
import promoRouter from './routes/promo';

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/experiences', experiencesRouter);
app.use('/api/bookings', bookingsRouter);
app.use('/api/promo', promoRouter);

const port = process.env.PORT || 4000;
app.listen(port, () => {
  console.log(`BookIt API listening on port ${port}`);
});
