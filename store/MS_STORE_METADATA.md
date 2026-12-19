# DocScope — Microsoft Store Metadata (EN)

> All user-visible store copy is English. Product name: **DocScope**. Publisher: **LxStudio**.

## Identity

| Field | Value |
|---|---|
| Product name | DocScope — Local-first document review with AI issue flags |
| Publisher | LxStudio |
| Category | Productivity |
| Age rating | G — no adult content, no data collection beyond local processing |
| Primary language | English (United States) |
| Price tier | Free with optional one-time Pro upgrade ($14.99 one-time) via Paddle (out-of-band) |

## PWABuilder inputs

| Field | Value |
|---|---|
| App URL | https://lm203688.github.io/docscope-lx/ |
| Web manifest URL | https://lm203688.github.io/docscope-lx/manifest.webmanifest |
| Package name | com.lxstudio.docscope |
| Publisher display name | LxStudio |
| Support URL | https://lm203688.github.io/docscope-lx/ |

## Short description (limit 100 chars)

> Local-first document review with AI issue flags

## Long description

Paste or import a document and let your own Gemini key flag issues, risks and inconsistencies for you to review, in one local place. Keep your documents on your device and export the review notes. All data stays on your device. No servers, no accounts, no telemetry.

**Everything is stored on your device.** No servers, no accounts, no telemetry. AI features use your own key (Google Gemini (bring your own key)); requests go directly from your app to that provider — we are not in the middle.

**Free** — no account, no sign-up: Review and store documents locally, plus up to ~20 AI review runs per month

**Pro (one-time, via Paddle)**: Everything in Free, unlimited AI review runs and export of review notes ($14.99 one-time).

**FAQ**

- **Where are my documents stored?** On your device in IndexedDB. Nothing is uploaded, and the app works offline.
- **How does the AI review work?** It uses a bring-your-own-key model. The document text is sent straight from your browser to the provider you configure (Gemini); we are not in the middle and we do not store it.
- **Is this legal advice?** No. DocScope is a document review and editing tool. It does not provide legal advice, and using it does not create an attorney-client relationship or make DocScope your lawyer. AI review is informational only and may contain errors. For legal matters, consult your own lawyer.
- **Is there a free version?** Yes - store and review documents locally, plus up to ~20 AI review runs per month. Pro removes the AI limit and adds export of review notes.
- **How much is Pro?** $14.99 one-time, no subscription.

## Keywords

document review, document checker, review notes, consistency check, structure check, writing tool, proofread, local

## Screenshots (1920×1080, English captions — captured with the store screenshot pipeline)

| File | Caption |
|---|---|
| `screenshots/DocScope_1_document.png` | Paste a document, name it and save it on your device |
| `screenshots/DocScope_2_docs.png` | My documents: saved local copies you can load again |
| `screenshots/DocScope_3_review.png` | AI review flags issues and next steps (informational, not legal advice) |
| `screenshots/DocScope_4_pro.png` | Pro: one-time unlock of unlimited AI reviews and export of review notes |
| `screenshots/DocScope_5_settings.png` | Settings: bring-your-own-key provider, API key held for the session only |

## Icons

- 44×44 (store), 50×50, 120×120, 192×192, 512×512 (repo icons/ directory, all generated at assembly).
- Design: product icon glyph, no text.

## Legal / privacy URLs (live)

- Privacy policy: https://lm203688.github.io/docscope-lx/pages/privacy.html
- Terms of service: https://lm203688.github.io/docscope-lx/pages/terms.html
- Refund policy: https://lm203688.github.io/docscope-lx/pages/refund.html

## Release notes

v1.0.0 initial release.

## Open item — out-of-band Paddle (O3)

The Pro upgrade is purchased through **Paddle** (out-of-band checkout), not Microsoft IAP. This path is validated live on PicPress Pro and TextLoom (both MSIX + out-of-band Paddle). If certification flags in-app payments, submit the free-tier store build and keep the PWA (with Paddle Pro) as the full version.
