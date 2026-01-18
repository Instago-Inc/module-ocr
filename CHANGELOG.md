## v1.0.2 - OCR Docs & Dependency Refresh
Clarified how PDF handling and AI extraction behave so the README and web docs describe the same expectations, and refreshed the release copy with clearer keywords for developer searches. Dependencies now point to the latest `http`, `log`, and `openai` packages to stay aligned with the runtime stack.

### Changed
- README and docs text now explains how `ocrPdfs`, `processAttachments`, and `aiExtract` handle attachment detection and JSON parsing.
- Runtime imports use `http@latest`, `log@latest`, and `openai@latest` for fresher, supported versions.
