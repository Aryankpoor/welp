const contactPath = (email: string) => "/contacts/" + encodeURIComponent(email);

export function newsletterConfigured() {
  return Boolean(process.env.RESEND_MARKETING_API_KEY && process.env.RESEND_NEWSLETTER_TOPIC_ID && process.env.RESEND_NEWSLETTER_SEGMENT_ID);
}

async function request(path: string, method = "GET", body?: unknown) {
  const key = process.env.RESEND_MARKETING_API_KEY;
  if (!key) throw new Error("Newsletter unavailable");
  const response = await fetch("https://api.resend.com" + path, {
    method,
    headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok && response.status !== 404) throw new Error("Newsletter request failed");
  return response;
}

export async function isNewsletterSubscribed(email: string) {
  const response = await request(contactPath(email));
  if (response.status === 404) return false;
  const contact = await response.json();
  if (contact.unsubscribed !== false) return false;

  const topics = await request(contactPath(email) + "/topics");
  if (topics.status === 404) return false;
  const { data } = await topics.json();
  return Array.isArray(data) && data.some(topic =>
    topic.id === process.env.RESEND_NEWSLETTER_TOPIC_ID && topic.subscription === "opt_in");
}

export async function setNewsletterSubscription(email: string, subscribed: boolean) {
  const topicId = process.env.RESEND_NEWSLETTER_TOPIC_ID;
  const segmentId = process.env.RESEND_NEWSLETTER_SEGMENT_ID;
  if (!topicId || !segmentId) throw new Error("Newsletter unavailable");

  const entry = { id: topicId, subscription: subscribed ? "opt_in" : "opt_out" };
  const contact = contactPath(email);
  const response = await request(contact + "/topics", "PATCH", { topics: [entry] });

  if (response.status === 404) {
    if (!subscribed) return;
    const created = await request("/contacts", "POST", {
      email, unsubscribed: false, topics: [entry], segments: [{ id: segmentId }],
    });
    if (!created.ok) throw new Error("Newsletter request failed");
    return;
  }

  if (subscribed) {
    const membership = await request(contact + "/segments/" + encodeURIComponent(segmentId), "POST");
    if (!membership.ok) throw new Error("Newsletter request failed");
    const updated = await request(contact, "PATCH", { unsubscribed: false });
    if (!updated.ok) throw new Error("Newsletter request failed");
  }
}

export async function removeNewsletterContact(email: string) {
  if (newsletterConfigured()) await request(contactPath(email), "DELETE");
}
