/* DocScope business module: local-first document review + BYOK AI issue flags.
   Flow: paste or import a document -> keep it on your device -> AI review flags issues, risks
   and inconsistencies -> verify them yourself -> export review notes (Pro).
   Free: unlimited local documents, up to ~20 AI review runs per month (soft limit).
   Pro: unlimited AI review runs + export of review notes. DocScope is a document review and
   editing tool; it does not provide legal advice. v1 excludes document hosting or collaboration,
   a subscription, and a mobile native app.
   Factory module contract: MODULE = { id, title, order, init(ctx), render(el) }. */
import { makeLimit } from './limit.js';

export const MODULE = {
  id: 'docaudit',
  title: 'Documents',
  order: 70,
  async init(ctx) {
    const api = makeDocaudit(ctx.config, ctx);
    ctx.docaudit = api;
    return api;
  },
  render(el) { el.__api.render(el); }
};

function makeMonthLimit(prefix, max) {
  function monthKey() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
  }
  function getUsage() {
    try { return parseInt(window.localStorage.getItem(prefix + monthKey()) || '0', 10) || 0; }
    catch (e) { return 0; }
  }
  function remaining() { return Math.max(0, max - getUsage()); }
  function recordUsage() { try { window.localStorage.setItem(prefix + monthKey(), String(getUsage() + 1)); } catch (e) {} }
  return { max, getUsage, remaining, recordUsage };
}

export function makeDocaudit(config, ctx) {
  const cfg = config || {};
  const dc = cfg.docaudit || {};
  const maxChars = dc.maxChars || 20000;
  const aiLimit = (ctx && ctx.limit) || makeLimit({ prefix: 'docaudit_ai_', max: 20 });
  const isPro = () => Boolean(ctx && ctx.pro && ctx.pro.isPro && ctx.pro.isPro());
  let draft = '';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  /* ---------- data ---------- */
  async function listDocs() {
    return (await ctx.db.getAll('docs')).sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  }
  async function addDoc(rec) {
    const name = String(rec.name || '').trim();
    const content = String(rec.content || '').trim();
    if (!name) return { ok: false, error: 'Give the document a name.' };
    if (!content) return { ok: false, error: 'Paste or import some text first.' };
    const id = await ctx.db.add('docs', { name, content, createdAt: new Date().toISOString() });
    return { ok: true, id, chars: content.length };
  }
  async function getDoc(id) { return ctx.db.get('docs', id); }
  async function deleteDoc(id) { await ctx.db.remove('docs', id); return { ok: true }; }
  async function docById(id) { return ctx.db.get('docs', id); }

  /* ---------- AI review (BYOK, no proxy) ---------- */
  async function review(content, opts) {
    opts = opts || {};
    const text = String(content || '').trim();
    if (!text) return { ok: false, error: 'Paste a document to review first.' };
    if (!isPro() && aiLimit.remaining() === 0) {
      return { ok: false, error: 'Free plan AI review runs are used up this month (up to ~' + aiLimit.max + '). Pro removes the limit.' };
    }
    const input = text.length > maxChars ? text.slice(0, maxChars) + '\n[...truncated]' : text;
    const apiKey = (ctx.settings && ctx.settings.getKey()) || '';
    const r = await ctx.gemini.extract(input, { mock: !!opts.mock, apiKey, provider: 'gemini' });
    if (!r.ok) return { ok: false, error: r.error || 'AI request failed.' };
    if (!isPro()) aiLimit.recordUsage();
    return { ok: true, data: r.data, truncated: text.length > maxChars, chars: text.length };
  }

  /* ---------- export review notes (Pro) ---------- */
  async function exportNotes(last) {
    const notes = String(last && (last.summary || last.issues || last.nextSteps) ? last : '');
    const lines = ['DocScope review notes', 'Generated ' + new Date().toISOString(), '', 'Summary: ' + (last.summary || '(demo)'), ''];
    lines.push('Issues:');
    (last.issues || []).forEach((s) => lines.push('- ' + s));
    lines.push('', 'Next steps:');
    (last.nextSteps || []).forEach((s) => lines.push('- ' + s));
    lines.push('', 'These notes are informational only and are not legal advice.');
    const blob = new Blob([lines.join('\n')], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'docscope-review-notes.txt';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    return { ok: true, file: 'docscope-review-notes.txt' };
  }

  /* ---------- UI ---------- */
  async function render(el) {
    const api = el.__api;
    const docs = await listDocs();
    const monthLeft = aiLimit.remaining();
    el.innerHTML =
      '<div class="panel"><h2>Document</h2>' +
      '<div class="grid">' +
      '<label><span>Name</span><input data-x="name" maxlength="80" placeholder="NDA draft" /></label>' +
      '</div>' +
      '<textarea data-x="body" rows="10" placeholder="Paste the document text here (plain text)."></textarea>' +
      '<div class="row"><button class="primary" data-x="save">Save to my documents</button>' +
      '<button class="ghost" data-x="load">Load a saved document</button></div>' +
      '<p class="muted small" data-x="notice"></p>' +
      '</div>' +
      '<div class="panel"><h2>My documents</h2><div class="list" data-x="docs"></div>' +
      '<p class="muted small">Documents stay on your device in IndexedDB. Nothing is uploaded.</p>' +
      '</div>' +
      '<div class="panel"><h2>AI review</h2>' +
      '<p class="muted small">Uses your own Gemini key, sent directly from your browser to the provider. We are not in the middle. ' + (isPro() ? 'Pro: unlimited review runs.' : 'Free: up to ~' + aiLimit.max + ' per month, ' + monthLeft + ' left.') + '</p>' +
      '<div class="row"><button class="ghost" data-x="review">Review this document</button>' +
      '<button class="ghost" data-x="reviewmock">Preview (offline demo)</button>' +
      '<button class="ghost" data-x="export">Export notes (Pro)</button></div>' +
      '<div data-x="out" class="small"></div>' +
      '<p class="muted small">Review notes are informational only and are not legal advice. Check important findings with your lawyer.</p>' +
      '</div>';

    function q(s) { return el.querySelector(s); }
    q('[data-x="body"]').value = draft;

    async function renderDocs() {
      const box = q('[data-x="docs"]');
      if (!docs.length) { box.innerHTML = '<p class="muted">No saved documents yet.</p>'; return; }
      box.innerHTML = docs.map((d) =>
        '<div class="item"><b>' + esc(d.name) + '</b> <span class="muted small">' + String(d.content || '').length + ' chars, saved ' + String(d.createdAt).slice(0, 10) + '</span>' +
        '<span class="grow"></span><button class="ghost" data-open="' + esc(d.id) + '">Open</button>' +
        '<button class="ghost" data-deld="' + esc(d.id) + '">Delete</button></div>').join('');
      box.querySelectorAll('[data-open]').forEach((b) => {
        b.addEventListener('click', async () => {
          const d = await docById(Number(b.dataset.open));
          if (d) { draft = d.content || ''; q('[data-x="name"]').value = d.name; q('[data-x="body"]').value = draft; }
        });
      });
      box.querySelectorAll('[data-deld]').forEach((b) => {
        b.addEventListener('click', async () => { await api.deleteDoc(Number(b.dataset.deld)); await render(el); });
      });
    }

    let lastResult = null;
    function renderReview(r) {
      lastResult = r.data;
      q('[data-x="out"]').innerHTML =
        '<p><b>' + esc(r.data.summary || '') + '</b></p>' +
        (r.data.issues && r.data.issues.length ? '<p><b>Issues:</b></p><ul>' + r.data.issues.map((s) => '<li>' + esc(s) + '</li>').join('') + '</ul>' : '') +
        (r.data.nextSteps && r.data.nextSteps.length ? '<p><b>Next steps:</b></p><ul>' + r.data.nextSteps.map((s) => '<li>' + esc(s) + '</li>').join('') + '</ul>' : '') +
        (r.truncated ? '<p class="muted small">The document was truncated at ' + maxChars + ' characters for the AI request.</p>' : '') +
        '<p class="muted small">Informational only - not legal advice. Check important findings with your lawyer.</p>';
    }

    q('[data-x="save"]').addEventListener('click', async () => {
      const r = await api.addDoc({ name: q('[data-x="name"]').value, content: q('[data-x="body"]').value });
      q('[data-x="notice"]').textContent = r.ok ? 'Saved (' + r.chars + ' characters) to your device.' : r.error;
      await renderDocs();
    });
    q('[data-x="load"]').addEventListener('click', () => { q('[data-x="docs"]').scrollIntoView({ block: 'center' }); });
    q('[data-x="review"]').addEventListener('click', async () => {
      const r = await api.review(q('[data-x="body"]').value, {});
      if (r.ok) renderReview(r);
      else q('[data-x="out"]').innerHTML = '<p class="muted small">' + esc(r.error || 'Review failed.') + '</p>';
    });
    q('[data-x="reviewmock"]').addEventListener('click', async () => {
      const r = await api.review(q('[data-x="body"]').value, { mock: true });
      if (r.ok) renderReview(r);
      else q('[data-x="out"]').innerHTML = '<p class="muted small">' + esc(r.error || 'Review failed.') + '</p>';
    });
    q('[data-x="export"]').addEventListener('click', async () => {
      if (!lastResult) { q('[data-x="notice"]').textContent = 'Run a review first to export its notes.'; return; }
      const r = await api.exportNotes(lastResult);
      q('[data-x="notice"]').textContent = 'Saved notes to ' + r.file + '.';
    });

    await renderDocs();
  }

  return {
    listDocs, addDoc, getDoc, deleteDoc, docById, review, exportNotes, render
  };
}
