# Server image generation (work in progress)

Endpoint: POST /.netlify/functions/generate-image

Authentication: Firebase Auth ID token in Authorization: Bearer <token>. Verified email required.
Body: {"prompt":"Describe the image"}.

Required **server-only** Netlify environment variables:
- FIREBASE_SERVICE_ACCOUNT_JSON: private service-account JSON, secret, never commit or paste in chat.
- GEMINI_API_KEY: server-only Gemini Developer API key, secret.
- GEMINI_IMAGE_MODEL: optional image-capable model identifier; default gemini-2.5-flash-image. Verify availability, pricing, and compatibility before enabling.

FIREBASE_PROJECT_ID alone does not authenticate a backend. The existing service account's IAM role is not a substitute for securely provisioning credentials. Prefer short-lived workload identity federation over long-lived JSON keys where supported.

Firestore server-managed data:
- users/{uid}: plan, freeImageUsed, imageCredits.
- generationJobs/{jobId}: uid, status, usedFreeWelcome, timestamps.

A verified new free user may reserve one welcome image. Further image generations require server-granted imageCredits. Client requests cannot choose their plan or increase credits. Firestore client security rules must deny writes to credit and plan fields.

**Not production ready:** No payment webhook, no server-side subscription activation, no per-user rate limiting or anti-sybil protection, no full end-to-end tests, no client UI integration. A user may create multiple accounts; email verification does not guarantee one free image per human. Timeout/refund errors require monitoring and reconciliation. This endpoint returns base64 directly and may need storage-backed delivery for large images.

Do not deploy this as a commercial release until credentials, billing, quotas, Firestore rules, observability and failure tests are complete.
