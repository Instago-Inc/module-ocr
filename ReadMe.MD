# module/ocr - V8 module

Turn PDF attachments into readable text and, if needed, extract structured fields with a short AI prompt. It is designed for lightweight document handling in workflows without extra setup.

Learn more at https://instago.ai.

## Technical reference

Exports
- `ocrPdfs(attachments, options)`
- `processAttachments({ attachments, lang?, firstPageOnly?, saveText? })`
- `aiExtract(texts, options)`

Usage
- `ocrPdfs(attachments, { lang?, firstPageOnly?, saveText? })` returns an array of `{ uid, filename, path, text }` for PDF-like attachments (expects attachment objects with `path`, plus `filename` or `contentType` to detect PDFs).
- `processAttachments({ attachments, lang?, firstPageOnly?, saveText? })` wraps `ocrPdfs` with the same behavior.
- `aiExtract(texts, { system, prompt, apiKey?, model?, debug?, baseUrl? })` returns `{ uid, filename, data }[]`; `data` is parsed JSON when present, and missing `system` or `prompt` yields an empty array.

Configuration
- Optional env key: `openai.apiKey`
- You can also pass `apiKey` directly to `aiExtract`.

Examples
```js
const ocr = require('ocr@latest');

const texts = await ocr.ocrPdfs(attachments, { lang: 'eng', firstPageOnly: true });

const extracted = await ocr.aiExtract(texts, {
  system: 'Extract invoice_number and total as JSON.',
  prompt: 'Return {"invoice_number":"...","total":"..."}',
  apiKey: env.openai.apiKey
});
```

```js
const ocr = require('ocr@latest');

const results = await ocr.processAttachments({
  attachments,
  saveText: true
});
```
