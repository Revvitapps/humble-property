/**
 * One lead pipeline for every terminal action (consultation request, contact
 * message, Ask helper hand-off). Each contact is kept on the device first, so
 * a request made offline is never lost, then posted to /api/pipeline, which
 * forwards it to PIPELINE_WEBHOOK_URL when that is set.
 */
export type LeadSource = "consult" | "contact" | "ask" | "report";

export type Contact = {
  id: string;
  source: LeadSource;
  createdAt: string;
  name: string;
  phone?: string;
  email?: string;
  organization?: string;
  orgType?: string;
  services?: string[];
  county?: string;
  size?: string;
  urgency?: string;
  message?: string;
  delivered?: boolean;
};

export const STORE_KEY = "hpig:requests";

export function readRequests(): Contact[] {
  try {
    return JSON.parse(localStorage.getItem(STORE_KEY) ?? "[]") as Contact[];
  } catch {
    return [];
  }
}

function save(list: Contact[]) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(list.slice(-20)));
  } catch {}
}

export async function upsertContact(input: Omit<Contact, "id" | "createdAt"> & { id?: string }): Promise<Contact> {
  const contact: Contact = {
    ...input,
    id: input.id ?? (crypto.randomUUID?.() ?? String(Date.now())),
    createdAt: new Date().toISOString(),
  };
  const list = readRequests().filter((c) => c.id !== contact.id);
  save([...list, contact]);
  try {
    const res = await fetch("/api/pipeline", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(contact),
    });
    contact.delivered = res.ok;
  } catch {
    contact.delivered = false;
  }
  save([...readRequests().filter((c) => c.id !== contact.id), contact]);
  return contact;
}

/** Re-sends anything saved while offline. Called when the app comes back online. */
export async function flushPending() {
  for (const c of readRequests().filter((r) => !r.delivered)) {
    await upsertContact(c);
  }
}
