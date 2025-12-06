import { createTRPCRouter, privateProcedure } from '../index';

export const userRouter = createTRPCRouter({
  getUser: privateProcedure.query(({ ctx }) => ctx.user),
  getSession: privateProcedure.query(({ ctx }) => ctx.session),
  getRole: privateProcedure.query(({ ctx }) => ctx.user?.role),
});
