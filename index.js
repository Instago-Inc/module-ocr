// modules_cache/ocr/1.0.0/index.js
// Helpers for OCRing PDFs and AI-based extraction of invoice fields

(function () {
  const httpx = require('http@latest');
  const log = require('log@latest').create('ocr');
  function isPdf(att) {
    const name = (att && att.filename) ? ('' + att.filename) : '';
    const type = (att && att.contentType) ? ('' + att.contentType) : '';
    return (/\.pdf$/i.test(name) || /pdf/i.test(type));
  }

  async function ocrPdfs(attachments, options) {
    const list = Array.isArray(attachments) ? attachments : [];
    const lang = (options && options.lang) || 'eng';
    const firstPageOnly = !!(options && options.firstPageOnly);
    const saveText = !!(options && options.saveText);
    const texts = [];

    for (const entry of list) {
      if (!isPdf(entry)) continue;
      try {
        const res = await ocr.extract({ path: entry.path, lang, mode: 'text', firstPageOnly, saveText });
        const t = (res && res.text) ? ('' + res.text) : '';
        if (res && res.savedTextPath) {
          log.info('Saved text to:', res.savedTextPath);
        }
        if (t) texts.push({ uid: entry.uid, filename: entry.filename || '', path: entry.path, text: t });
      } catch (e) {
        console.error('OCR failed:', entry && entry.path, (e && (e.message || e)) || 'unknown');
      }
    }
    return texts;
  }

  // High-level convenience: pass an object with attachments and options
  async function processAttachments({ attachments, lang, firstPageOnly, saveText } = {}) {
    const list = Array.isArray(attachments) ? attachments : [];
    const opts = {
      lang: lang || 'eng',
      firstPageOnly: !!firstPageOnly,
      saveText: !!saveText
    };
    return ocrPdfs(list, opts);
  }

  async function aiExtract(texts, options) {
    const list = Array.isArray(texts) ? texts : [];
    if (!list.length) return [];

    let openai = null;
    try { openai = require('openai@latest'); } catch (e) { openai = null; }

    const system = (options && options.system) || '';
    const prompt = (options && options.prompt) || '';
    const apiKey = (options && options.apiKey) || sys.env.get('openai.apiKey');
    const model = (options && options.model) || 'gpt-4o-mini';
    const debug = !!(options && options.debug);

    if (!system || !prompt) {
      console.error('AI: missing system/prompt — provide them from the workflow step.');
      return [];
    }

    if (apiKey && openai && typeof openai.configure === 'function') {
      try { openai.configure({ apiKey, model }); } catch {}
    }

    const results = [];
    for (const it of list) {
      const user = (prompt + '\n\n' + (it.text || '')).slice(0, 6000);
      try {
        let out;
        if (openai && typeof openai.chatJSON === 'function') {
          out = await openai.chatJSON({ system, user, apiKey, model, debug });
        } else {
          // Fallback: direct HTTP call to OpenAI API via httpx
          const url = ((options && options.baseUrl) || 'https://api.openai.com/v1') + '/chat/completions';
          const bodyObj = { model: model || 'gpt-4o-mini', messages: [ { role: 'system', content: system }, { role: 'user', content: user } ], response_format: { type: 'json_object' }, temperature: 0 };
          const r = await httpx.json({ url, method: 'POST', headers: { 'Authorization': 'Bearer ' + apiKey, 'Content-Type': 'application/json' }, bodyObj, debug: !!debug });
          const raw = r && r.json;
          let content = raw && raw.choices && raw.choices[0] && raw.choices[0].message && raw.choices[0].message.content;
          if (typeof content !== 'string') content = '';
          content = content.trim().replace(/^```(json)?\s*/i, '').replace(/\s*```\s*$/, '');
          let data; try { data = JSON.parse(content); } catch { data = undefined; }
          out = { raw: raw, data };
        }
        log.debug('aiExtract:item', { ok: !!(out && out.data) });
        results.push({ uid: it.uid, filename: it.filename, data: out && out.data });
      } catch (e) {
        console.error('AI chat failed:', (e && (e.message || e)) || 'unknown');
      }
    }
    return results;
  }

  module.exports = { ocrPdfs, aiExtract, processAttachments };
})();
