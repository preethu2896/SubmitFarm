// Explicit development-only operator command. Never prints keys or sends test mail.
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
createRequire(require.resolve('next/package.json'))('@next/env').loadEnvConfig(process.cwd());
const secret = process.env.CLERK_SECRET_KEY;
if (!secret?.startsWith('sk_test_')) throw new Error('Development Clerk key required');
const headers = { Authorization: `Bearer ${secret}`, 'Content-Type': 'application/json' };
const api = 'https://api.clerk.com/v1';
const instance = await fetch(`${api}/instance`, { headers });
const identity = await instance.json();
if (!instance.ok || identity.id !== 'ins_3N3NIo2PYgx8nrTQf5beK87IrF2') throw new Error('Unexpected Clerk instance; no templates changed');
const body = await readFile('emails/clerk/magic-link.html', 'utf8');
const markup = await readFile('emails/clerk/magic-link.revolvapp.html', 'utf8');
const apply = process.argv.includes('--apply');
const backup = `.submitfarm/clerk-template-backups/${Date.now()}`;
for (const [slug, subject] of [['magic_link_sign_in', 'Your SubmitFarm sign-in link'], ['magic_link_sign_up', 'Verify your email to join SubmitFarm']]) {
  const before = await fetch(`${api}/templates/email/${slug}`, { headers });
  if (!before.ok) throw new Error(`Could not read ${slug}; stopped`);
  const template = await before.json();
  if (!template.can_edit_body || !template.delivered_by_clerk) throw new Error(`Template ${slug} cannot be safely updated`);
  for (const variable of template.required_variables ?? []) {
    if (!body.includes(`{{${variable}}}`) || !markup.includes(`{{${variable}}}`)) throw new Error(`Required variable missing: ${variable}`);
  }
  const preview = await fetch(`${api}/templates/email/${slug}/preview`, { method: 'POST', headers, body: JSON.stringify({ body, subject }) });
  if (!preview.ok) { console.log(JSON.stringify({ slug, previewStatus: preview.status, applied: false })); process.exitCode = 1; break; }
  if (!apply) { console.log(JSON.stringify({ slug, subject, previewStatus: preview.status, applied: false })); continue; }
  await mkdir(backup, { recursive: true });
  await writeFile(`${backup}/${slug}.json`, JSON.stringify(template, null, 2), { flag: 'wx' });
  const updated = await fetch(`${api}/templates/email/${slug}`, { method: 'PUT', headers, body: JSON.stringify({ name: template.name, subject, body, markup, delivered_by_clerk: true }) });
  if (!updated.ok) { console.log(JSON.stringify({ slug, updateStatus: updated.status, applied: false })); process.exitCode = 1; break; }
  const after = await fetch(`${api}/templates/email/${slug}`, { headers });
  const verified = await after.json();
  const confirmed = after.ok && verified.subject === subject && verified.body.includes('{{magic_link}}') && verified.body.includes('Hi {{user.email_address}}') && verified.delivered_by_clerk;
  console.log(JSON.stringify({ slug, applied: confirmed, subject: verified.subject }));
  if (!confirmed) { process.exitCode = 1; break; }
}
