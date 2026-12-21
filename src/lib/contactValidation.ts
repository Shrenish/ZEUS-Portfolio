export interface ContactValidationResult {
  valid: boolean;
  data?: {
    name: string;
    email: string;
    message: string;
  };
  fields?: Record<string, string>;
}

export function stripControlChars(value: string): string {
  return value.replace(/[\u0000-\u001F\u007F]/g, " ").trim();
}

export function isValidEmail(email: string): boolean {
  if (email.length > 254) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

export function validateContactPayload(payload: unknown): ContactValidationResult {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return {
      valid: false,
      fields: { payload: "Invalid request structure." },
    };
  }

  const record = payload as Record<string, unknown>;
  const name = typeof record.name === "string" ? stripControlChars(record.name) : "";
  const email = typeof record.email === "string" ? stripControlChars(record.email) : "";
  const message =
    typeof record.message === "string"
      ? record.message.replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, "").trim()
      : "";

  const fields: Record<string, string> = {};
  if (name.length < 2 || name.length > 100) {
    fields.name = "Name must be between 2 and 100 characters.";
  }
  if (!isValidEmail(email)) {
    fields.email = "Please enter a valid email address.";
  }
  if (message.length < 10 || message.length > 2000) {
    fields.message = "Message must be between 10 and 2000 characters.";
  }

  if (Object.keys(fields).length > 0) {
    return { valid: false, fields };
  }

  return {
    valid: true,
    data: { name, email, message },
  };
}
