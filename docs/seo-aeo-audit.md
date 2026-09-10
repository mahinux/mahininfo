# SEO / AEO preflight

## Confirmed stack

- Next.js 16.2.4 App Router, React 19.2.4, TypeScript.
- Supabase stores site settings, resume data, projects, and posts.
- Custom authenticated dashboard at `/dashboard`; content uses Server Actions.
- Cloudinary stores and serves images.
- Deployment provider and production origin are not confirmed by repository configuration.

## Existing implementation

- Home and About have editable SEO title, description, and OG image references under `/dashboard/site`.
- Projects and posts have editable slugs, SEO titles, descriptions, and feature images.
- Metadata is produced by server-side `generateMetadata` functions.
- The shared OG helper uses a 1600 x 840 display image, with automatic format selection; this is not the dedicated share variant requested in Phase 2.5.
- Canonical URLs, full Twitter metadata, per-page indexing controls, and dedicated SEO summaries are not implemented.
- Inline editor uploads currently insert an empty alt attribute. Upload and save validation must cover hero, logo, resume, feature, OG, client logo, testimonial, and inline images.
- Home and About currently have fixed filesystem routes. Editable slugs require route resolution, collision validation, and redirects; a form field alone would be insufficient.
- No generated sitemap, robots, or llms route was found.

## Before implementation

Confirm the production HTTPS origin for the single `SITE_URL` variable and deployment provider. Do not invent an origin for canonical URLs.

Decide how Phase 1 schema changes will be applied to Supabase; provide a reviewed migration if database administration is unavailable.

## Phase boundaries

1. Typed per-page fields, dashboard previews, metadata wiring, editable routes, required image alt text.
2. Site settings, editable robots rules, sitemap, llms, icons/manifest.
2.5. Baseline live share checks before changing share-image resolution, dedicated variants, preview deployment and scraper checks.
3. Structured data.
4. AEO content blocks and relationships.
5. Save/preview health checks.
6. Performance and before/after Lighthouse verification.

Stop after each phase and await the user's go-ahead. Do not claim social platforms have been verified without actual public URL checks.

## Preflight change

Removed the visible year from project cards. Project dates remain stored for future metadata and structured data.

Phase 1 has not been implemented during this preflight.
