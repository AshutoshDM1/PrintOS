import { oc } from '@orpc/contract';
import * as z from 'zod';
import { customersContract } from './customers.contract.js';
import { usersContract } from './users.contract.js';

export const statusOutputSchema = z.object({
  message: z.string(),
  timestamp: z.string(),
  status: z.literal('healthy'),
});

export const appContract = {
  health: oc.output(statusOutputSchema),
  api: oc.output(statusOutputSchema),
  customers: customersContract,
  users: usersContract,
};

export type AppContract = typeof appContract;

export * from './customers.contract.js';
export * from './users.contract.js';
