/** Sends mail through Resend. The sending domain's SPF, DKIM and DMARC records live in Cloudflare DNS (see README). */
export interface Message { to: string; subject: string; html: string; text: string; headers?: Record<string, string> }

export async function sendMail(
  env: { resendKey: string; from: string; replyTo: string },
  msg: Message,
  fetcher: typeof fetch = fetch,
): Promise<{ id: string }> {
  const res = await fetcher('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${env.resendKey}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      from: env.from, to: [msg.to], subject: msg.subject, html: msg.html, text: msg.text,
      ...(env.replyTo ? { reply_to: env.replyTo } : {}), ...(msg.headers ? { headers: msg.headers } : {}),
    }),
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`Resend returned ${res.status}`);
  const data = (await res.json().catch(() => ({}))) as { id?: string };
  return { id: data.id || '' };
}
