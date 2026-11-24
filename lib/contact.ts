import "server-only";

export function getContactFormId(): string | null {
  const id = process.env.CONTACT_FORM_7_ID?.trim();
  return id && /^[1-9]\d{0,9}$/.test(id) ? id : null;
}

/** Public business address only. No email provider credentials are exposed. */
export function getContactEmail(): string | null {
  const email = process.env.CONTACT_EMAIL?.trim();
  return email && /^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/.test(email) ? email : null;
}
