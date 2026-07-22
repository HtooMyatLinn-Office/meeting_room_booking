import { Router } from 'express';
import { authRouter } from '../modules/auth/auth.routes';
import { usersRouter } from '../modules/users/users.routes';
import { bookingsRouter } from '../modules/bookings/bookings.routes';
import { summaryRouter } from '../modules/summary/summary.routes';

export const apiRouter = Router();

apiRouter.use('/auth', authRouter);
apiRouter.use('/users', usersRouter);
apiRouter.use('/bookings', bookingsRouter);
apiRouter.use('/summary', summaryRouter);
