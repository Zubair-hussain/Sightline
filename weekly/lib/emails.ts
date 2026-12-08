import { escapeHtml } from './validate.js';

const wrap = (title: string, body: string): string => `<!doctype html><html><body style="margin:0;background:#f5f5f7;font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;color:#1d1d1f">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fff;border-radius:16px;padding:32px">
<tr><td><p style="margin:0 0 20px;font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:#6e6e73">Sightline</p>
<h1 style="margin:0 0 16px;font-size:24px;line-height:1.25">${escapeHtml(title)}</h1>${body}</td></tr></table></td></tr></table></body></html>`;

export function confirmEmail(opts: { name: string; site: string; link: string }) {
  const name = escapeHtml(opts.name); const site = escapeHtml(opts.site);
  return {
    subject: 'Confirm your weekly Sightline report',
    html: wrap('Confirm your email', `<p style="font-size:16px;line-height:1.55">Hi ${name}, someone asked for a weekly audit of <strong>${site}</strong> to be sent to this address. If that was you, confirm below and the first report arrives within a week.</p>
<p style="margin:24px 0"><a href="${escapeHtml(opts.link)}" style="background:#0071e3;color:#fff;text-decoration:none;padding:12px 22px;border-radius:980px;font-size:16px;display:inline-block">Confirm my email</a></p>
<p style="font-size:14px;line-height:1.5;color:#6e6e73">The link works for 48 hours. If you did not ask for this, ignore this message and nothing will be sent.</p>`),
    text: `Hi ${opts.name},\n\nSomeone asked for a weekly Sightline audit of ${opts.site} to be sent to this address. If that was you, confirm here (the link works for 48 hours):\n\n${opts.link}\n\nIf you did not ask for this, ignore this message and nothing will be sent.\n`,
  };
}

export function welcomeEmail(opts: { name: string; site: string; unsubscribe: string }) {
  const name = escapeHtml(opts.name); const site = escapeHtml(opts.site);
  return {
    subject: 'You are set: weekly reports for ' + opts.site,
    html: wrap('You are confirmed', `<p style="font-size:16px;line-height:1.55">Thanks ${name}. Sightline will audit <strong>${site}</strong> every week and email you the score, what changed since last time, and the fixes that matter most.</p>
<p style="font-size:14px;line-height:1.5;color:#6e6e73"><a href="${escapeHtml(opts.unsubscribe)}" style="color:#6e6e73">Unsubscribe</a> at any time.</p>`),
    text: `Thanks ${opts.name}. Sightline will audit ${opts.site} every week and email you the score, what changed and the fixes that matter most.\n\nUnsubscribe: ${opts.unsubscribe}\n`,
  };
}
