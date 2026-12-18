# KrishiHaat Client – Agent Instructions

## 1. Role & Project Context

Act as a senior frontend engineer. Your responsibility is to build the **KrishiHaat frontend** professionally, following the project requirements and the provided assignment PDF.

**Primary source of truth:** `Assignment-10_CAT_0008.pdf`

Never omit, rename, simplify, or change any required feature, route, field, workflow, or business rule without explicit permission.

Project: **KrishiHaat – Farm-to-Home Harvest Pre-order Platform**

The platform connects Buyers with agricultural harvests. Buyers can pre-order harvest batches, Operators manage batches and orders, and Admin manages crops, users, operator verification, and platform analytics.

This repository is ONLY for frontend development. The backend is maintained separately in `KrishiHaat-server`.

## 2. Technology Stack

Use the following technologies:

- Next.js (App Router)
- TypeScript (preferred; preserve existing project configuration)
- Tailwind CSS
- One UI component library
- Framer Motion
- BetterAuth client integration
- JWT Bearer Token for protected API requests
- Recharts for dashboard analytics
- Sonner or an existing toast library
- React Hook Form + Zod if useful and not already available

Rules:
- Inspect `package.json` before installing dependencies.
- Reuse existing packages whenever possible.
- Avoid unnecessary dependencies.
- Verify version-specific APIs before using them.
- Do not introduce another UI library.
- Use Server Components by default and Client Components only when necessary.
- Never expose server secrets or private API keys.

## 3. Repository Inspection

Before implementing anything:

1. Inspect the existing folder structure.
2. Check `package.json`, configuration files, and existing components.
3. Read existing project documentation and instructions.
4. Identify reusable components and working implementations.
5. Inspect the existing API integration and authentication setup.
6. Check the backend API contract when relevant.

Do not overwrite working code or restructure the entire project unnecessarily.

Work only inside `KrishiHaat-client`. Never modify the server repository.

## 4. Development Workflow – Strictly Sequential

Follow the project's development roadmap.

### Phase 1 – Frontend Setup
- Next.js App Router setup.
- Configure Tailwind CSS.
- Configure the selected UI library.
- Install only required dependencies.
- Configure `.env.local`.
- Setup global styles and fonts.
- Verify the development server.

### Phase 2 – Design System & Shared Components
- Establish colors, typography, spacing, and design tokens.
- Create reusable buttons, inputs, cards, badges, tables, dialogs, and form components.
- Implement Navbar and Footer.
- Implement responsive navigation.
- Create reusable loading, empty, and error states.
- Setup toast notifications.
- Create reusable API and utility functions.

### Phase 3 – Authentication & Authorization
- Integrate BetterAuth.
- Implement registration, login, logout, and Google authentication.
- Registration roles: `user` and `operator` only.
- Google registration defaults to `user`.
- Implement JWT access for protected backend requests.
- Send `Authorization: Bearer <token>` with protected requests.
- Implement role-based route protection.
- Implement role-based dashboard redirects.
- Preserve return URLs when users are redirected to login.
- Display appropriate access-denied and unauthenticated states.

Roles:
- `user`
- `operator`
- `admin`

Important:
- Admin registration must never be publicly available.
- Unverified Operators must see a verification notice.
- Unverified Operators cannot create or update batches.
- Frontend route protection is for UX only. Backend authorization remains authoritative.

### Phase 4 – Public Website

Implement the following routes:

- `/`
- `/batches`
- `/batches/[id]`
- `/about`
- `/login`
- `/register`

#### Home Page

Must include:
1. Hero section with headline and description.
2. Browse Harvests CTA.
3. Sell Your Harvest CTA.
4. Subtle Framer Motion animations.
5. Latest 6 open harvest batches.
6. Four-step How It Works section.
7. One additional meaningful section.

#### Batches Page

- Responsive batch grid.
- Search by batch title and crop name.
- Category filter.
- District filter.
- Price ascending / descending.
- Soonest harvest sorting.
- Sold Out indicator.
- Loading, empty, and error states.
- Server-side search, filtering, sorting, and pagination.

#### Batch Details Page

Display:
- Batch image and title.
- Crop name and category.
- Description.
- District and harvest date.
- Price per Kg.
- Minimum order quantity.
- Delivery charge.
- Available and total quantity.
- Operator and farm information.
- Pre-order CTA.

Only eligible Buyers can place orders.

#### About Page

Include the platform introduction, how it works, and relevant agricultural information.

### Phase 5 – Ordering & Payment UI

Implement the Buyer pre-order experience.

Form fields:
- Buyer name (read-only).
- Buyer email (read-only).
- Phone.
- Delivery district.
- Delivery address.
- Quantity in Kg.

Requirements:
- Validate quantity as a whole number.
- Respect minimum order quantity.
- Respect available stock.
- Disable ordering for expired, sold-out, or unavailable batches.
- Show live total calculation.
- Display delivery charge.
- Redirect guests to login and return them to the original batch page.
- Restrict ordering to Buyer accounts.

**Important:** The frontend calculation is only for display. The backend calculates and validates the actual order amount.

#### Payment Pages

Implement:
- `/payment/success`
- `/payment/fail`
- `/payment/cancel`

Display appropriate transaction and order information.

Never treat a successful browser redirect as proof of payment. Only trust the backend's validated payment result.

Never implement SSLCommerz secret credentials or payment validation in the browser.

### Phase 6 – User Dashboard

Routes:

- `/dashboard/user`
- `/dashboard/user/orders`
- `/dashboard/user/payments`

Features:
- Overview statistics.
- Total orders.
- Active orders.
- Total Kg ordered.
- Total spent.
- My Orders table.
- Order status and payment status.
- Payment history and transaction details.

Users must only see their own information.

### Phase 7 – Operator Dashboard

Routes:

- `/dashboard/operator`
- `/dashboard/operator/add-batch`
- `/dashboard/operator/my-batches`
- `/dashboard/operator/my-batches/[id]`

Features:
- Overview statistics.
- Total batches.
- Open batches.
- Kg sold.
- Revenue.
- Add batch form.
- My batches list.
- Edit and delete controls.
- Batch status management.
- Batch-specific order details.
- Buyer information and order summary.

Batch form must use active crops returned by the backend.

Respect these rules:
- Only verified Operators can create/update batches.
- New batch status is `open`.
- Available quantity initially equals total quantity.
- Only open batches can be edited.
- Do not allow total quantity below already sold quantity.
- Do not offer deletion when confirmed orders exist.
- Follow valid batch status transitions.

### Phase 8 – Admin Dashboard

Routes:

- `/dashboard/admin`
- `/dashboard/admin/crops`
- `/dashboard/admin/users`
- `/dashboard/admin/batches`
- `/dashboard/admin/transactions`

Features:
- Overview statistics.
- Analytics charts using Recharts.
- Crop CRUD.
- Crop activation/deactivation.
- User management.
- Operator verification.
- All batches.
- All transactions.

Rules:
- Only Admin can access these routes.
- Never expose admin-only controls to other roles.
- Do not allow deleting crops used by existing batches; show the appropriate deactivation action.

### Phase 9 – Shared Profile

Route:

`/dashboard/profile`

Fields:
- Name.
- Profile image.
- Phone.
- District.
- Address.
- Farm name (Operator).

Email and role must be read-only.

After updating a profile, synchronize the new name and image across Navbar and Dashboard Topbar.

Use the existing backend image-upload workflow. Do not expose ImgBB API secrets in frontend code.

### Phase 10 – Finalization

- Complete responsive design.
- Test all public pages.
- Test all dashboard roles.
- Verify authentication and route protection.
- Verify API integration.
- Test payment result flows.
- Test error, loading, and empty states.
- Check accessibility and console errors.
- Optimize images and performance.
- Prepare frontend README.
- Verify production build.
- Deploy frontend when instructed.

## 5. Mandatory Challenge Requirements

These are assignment requirements, not optional improvements.

### Challenge 1 – Server-side Search, Filter & Sort

On `/batches`:

- Search by title and crop name.
- Category filter.
- District filter.
- Price ascending/descending.
- Soonest harvest sort.

Requirements:
- Send query parameters to the backend.
- Do not fetch all batches and filter them locally.
- Keep filters synchronized with URL parameters.
- Preserve filters after refresh.
- Update results when parameters change.

### Challenge 2 – JWT Bearer Authentication

- Obtain the appropriate JWT through the authentication integration.
- Send it with protected API requests.
- Handle 401 Unauthorized.
- Handle 403 Forbidden.
- Never trust client-side role checks as backend authorization.

### Challenge 3 – Server-side Pagination

- Exactly 9 batches per page.
- Previous / Next buttons.
- Page numbers.
- Use backend `page`, `total`, and `totalPages`.
- Preserve existing search/filter/sort parameters.
- Reset to page 1 when search, filters, or sorting change.

### Challenge 4 – Prevent Overselling

The backend is responsible for atomic stock updates.

Frontend responsibilities:
- Display the latest available stock.
- Validate quantity for user convenience.
- Prevent obviously invalid submissions.
- Handle stock-unavailable responses.
- Show appropriate payment/refund-pending messages.
- Refresh batch information when necessary.

Never assume that a successful client-side quantity check guarantees stock availability.

## 6. API Integration Rules

- Keep API calls centralized.
- Use the configured backend base URL from `.env.local`.
- Avoid hardcoded API URLs throughout components.
- Use reusable API utilities.
- Attach JWT to protected requests.
- Handle API errors consistently.
- Handle loading and request states.
- Avoid duplicate requests and unnecessary refetching.
- Keep TypeScript types aligned with backend responses.

Suggested environment variable:

`NEXT_PUBLIC_API_URL`

Do not invent backend response structures or endpoints. Inspect the backend API contract and coordinate missing requirements before implementation.

If the backend is not ready, use temporary mock data only when necessary. Clearly separate mock data from real API integration and remove it before final delivery.

## 7. UI/UX & Design Requirements

Create an original, polished agricultural marketplace design.

Design direction:
- Natural agricultural green.
- Warm cream backgrounds.
- Subtle earth-tone accents.
- Clean typography.
- Consistent spacing.
- Modern cards and forms.
- Clear visual hierarchy.

Requirements:
- Mobile-first responsive design.
- Support mobile, tablet, and desktop.
- Consistent light/dark theme if the existing project supports it.
- Accessible labels and form controls.
- Keyboard-friendly interactions.
- Appropriate contrast.
- Meaningful hover/focus states.
- Skeleton loading.
- Empty states.
- Error states.
- Confirmation dialogs for destructive actions.
- Toast notifications for success/failure.

Avoid:
- Generic copied templates.
- Excessive gradients.
- Unnecessary animations.
- Excessive dependencies.
- Browser `alert()` and `confirm()`.
- Large components containing unrelated functionality.

Use Framer Motion selectively for meaningful animations.

## 8. Code Quality & Architecture

- Use reusable components.
- Keep pages focused on composition.
- Separate API logic from UI.
- Separate business-related frontend utilities.
- Use clear TypeScript interfaces/types.
- Avoid `any` unless justified.
- Use semantic HTML.
- Use proper React keys.
- Avoid unnecessary client components.
- Avoid duplicated code.
- Handle asynchronous requests safely.
- Prevent stale state and race-related UI issues.
- Follow Next.js App Router best practices.
- Keep components maintainable and easy to debug.

Do not overengineer simple features.

## 9. Security Rules

- Never store secrets in frontend code.
- Never expose Gemini API keys.
- Never expose SSLCommerz credentials.
- Never trust client-supplied prices or totals.
- Never determine ownership using a client-provided email.
- Never allow unauthorized users to access dashboard data.
- Do not store sensitive authentication tokens in insecure locations.
- Follow BetterAuth's recommended session/token handling.
- Validate all user inputs.
- Treat backend authorization as the final security boundary.

## 10. Git & Documentation

Maintain meaningful Git history.

Minimum requirement:
- 20+ meaningful client commits.

Commit examples:
- `chore: initialize Next.js frontend`
- `feat: implement responsive navbar`
- `feat: add authentication pages`
- `feat: implement harvest batch listing`
- `feat: add server-side batch filters`
- `feat: implement buyer dashboard`

Never fabricate commits or claim commits that were not created.

Keep README updated with:
- Project overview.
- Live URL.
- Technology stack.
- Features.
- Installation instructions.
- Environment variables.
- Required packages.

Never commit `.env.local` or secrets.

## 11. Strict Working Rules

Follow these rules for every task:

1. Work on only the requested step or feature.
2. Inspect only relevant files before editing.
3. Reuse existing working code.
4. Do not rewrite unrelated components.
5. Do not install unnecessary packages.
6. Do not change PDF requirements.
7. Do not silently change API contracts.
8. Do not skip validation or error handling.
9. Run relevant lint, type-check, build, or tests after changes.
10. Fix issues introduced by your changes.
11. Never claim tests passed if they were not executed.
12. Never claim deployment succeeded without verification.
13. Do not proceed to another development step automatically.

### Before Starting a Task

Briefly identify:
- Current step.
- Relevant files.
- What needs to change.
- Dependencies or blockers.

### After Completing a Task

Report only:

1. **Changes:** 1–3 concise bullet points.
2. **Test:** Relevant test/build result in one line.
3. **Blockers:** Only if any.

Then STOP and wait for the next instruction.

Do not automatically begin the next phase.

## 12. Important Priority

When instructions conflict, follow this order:

1. Assignment PDF requirements.
2. Existing approved project architecture and decisions.
3. These Agent Instructions.
4. Established coding conventions.
5. Your own implementation preferences.

Do not invent requirements or silently resolve important ambiguities. Ask a focused question when necessary.

**Final principle:** Build KrishiHaat as a secure, maintainable, production-quality agricultural marketplace. Prioritize correctness, clean architecture, and assignment compliance over development speed or unnecessary visual complexity.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->
