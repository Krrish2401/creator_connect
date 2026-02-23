export interface EmailOptions {
  to: string | string[];
  subject: string;
  text?: string;
  from?: string;
}

export interface EmailResponse {
  success: boolean;
  messageId?: string;
  error?: string;
}
