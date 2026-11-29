import { apiClient, ApiBackend } from '../apiClient';
import type { ContactEmailPayload, ContactEmailResponse } from './email.type';

export const emailService = {
  /**
   * Sends a contact email to Shivam and a confirmation email to the user
   */
  async sendContactEmail(payload: ContactEmailPayload): Promise<ContactEmailResponse> {
    const response = await apiClient.post<ContactEmailResponse>('/email', payload);
    return response.data;
  },
};

export { ApiBackend };
export default emailService;
