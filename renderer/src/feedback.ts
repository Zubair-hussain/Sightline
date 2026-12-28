/* Feedback goes to the project's GitHub issue forms. This only builds the address with the answers filled in: the user
   reads it and posts it from their own GitHub account, so no app holds a GitHub token and nothing is sent by itself.
   renderer/src/feedback.ts is the same file, because the interface is compiled on its own. A test keeps them equal. */

export const FEEDBACK_REPO = 'https://github.com/Zubair-hussain/Sightline';

export type FeedbackKind = 'bug' | 'wrong' | 'idea' | 'question';
export const FEEDBACK_KINDS: FeedbackKind[] = ['bug', 'wrong', 'idea', 'question'];

export interface Feedback {
  kind: FeedbackKind;
  message: string;
  /** which app it comes from, such as "Web app" */
  source: string;
  version?: string;
  /** name of the audit check, for a wrong result */
  check?: string;
  /** website address, only when the user chose to share it */
  site?: string;
}

/** GitHub refuses very long addresses. */
export const MAX_FEEDBACK_URL = 7500;

const oneLine = (v: string, max: number) => v.replace(/\s+/g, ' ').trim().slice(0, max);

/** The GitHub form with the answers filled in, or null when the message is too long to fit in an address. */
export function feedbackUrl(f: Feedback): string | null {
  const message = f.message.trim();
  const from = `Sent from: ${f.source}${f.version ? ` ${f.version}` : ''}`;
  const site = oneLine(f.site ?? '', 300);
  const check = oneLine(f.check ?? '', 200);
  const summary = check && f.kind === 'wrong' ? check : oneLine(message, 70);
  const text = message ? `${message}\n\n${from}` : '';

  let path = '/issues/new';
  let fields: Record<string, string>;
  if (f.kind === 'bug') fields = { template: 'bug_report.yml', what: text, url: site, version: f.version ?? '' };
  else if (f.kind === 'wrong') fields = { template: 'wrong_result.yml', why: text, check, url: site };
  else if (f.kind === 'idea') fields = { template: 'feature_request.yml', idea: text };
  else { path = '/discussions/new'; fields = { category: 'q-a', body: text }; }
  if (summary) fields.title = summary;

  const query = new URLSearchParams(Object.entries(fields).filter(([, v]) => v));
  const url = `${FEEDBACK_REPO}${path}?${query}`;
  return url.length > MAX_FEEDBACK_URL ? null : url;
}
