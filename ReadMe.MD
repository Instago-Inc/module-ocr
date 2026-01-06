# module/ocr - V8 module

Turn PDF attachments into readable text and optionally pull out structured details with a short AI prompt. It is built for simple workflows where you want to automate invoice or document intake without fuss.

Learn more at https://instago.ai.

## Technical reference

Exports
- `ocrPdfs(attachments, options)`
- `processAttachments({ attachments, lang?, firstPageOnly?, saveText? })`
- `aiExtract(texts, options)`

Usage
- `ocrPdfs(attachments, { lang?, firstPageOnly?, saveText? })` returns an array of `{ uid, filename, path, text }` for PDF-like attachments.
- `processAttachments({ attachments, lang?, firstPageOnly?, saveText? })` is a wrapper around `ocrPdfs` with the same behavior.
- `aiExtract(texts, { system, prompt, apiKey?, model?, debug?, baseUrl? })` returns `{ uid, filename, data }[]` where `data` is parsed JSON if the AI response contains valid JSON.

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
