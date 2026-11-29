import { oc } from '@orpc/contract';
import * as z from 'zod';

export const notificationStatusSchema = z.enum(['pending', 'sent', 'failed']);

export const notificationEventSchema = z.object({
  id: z.string(),
  eventKey: z.string(),
  eventType: z.string(),
  recipientEmail: z.string(),
  subject: z.string(),
  orderId: z.string().nullable(),
  draftOrderId: z.string().nullable(),
  status: notificationStatusSchema,
  attempts: z.number().int().nonnegative(),
  lastError: z.string().nullable(),
  sentAt: z.string().nullable(),
  createdAt: z.string(),
});

export const listNotificationsInputSchema = z.object({
  status: notificationStatusSchema.optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const listNotificationsOutputSchema = z.object({
  items: z.array(notificationEventSchema),
  total: z.number().int().nonnegative(),
  page: z.number().int().positive(),
  limit: z.number().int().positive(),
});

export const retryNotificationInputSchema = z.object({
  id: z.string().trim().min(1, 'Notification ID is required'),
});

export const notificationsContract = {
  list: oc.input(listNotificationsInputSchema).output(listNotificationsOutputSchema),
  retry: oc.input(retryNotificationInputSchema).output(notificationEventSchema),
};

export type NotificationStatus = z.infer<typeof notificationStatusSchema>;
export type NotificationEventDTO = z.infer<typeof notificationEventSchema>;
export type ListNotificationsInput = z.input<typeof listNotificationsInputSchema>;
export type ListNotificationsOutput = z.infer<typeof listNotificationsOutputSchema>;
