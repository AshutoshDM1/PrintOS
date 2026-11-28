export interface ContactEmailPayload {
  fullName: string;
  email: string;
  message: string;
}

export interface ContactEmailResponse {
  success: boolean;
  message: string;
}
