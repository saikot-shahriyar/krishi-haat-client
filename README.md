# KrishiHaat

**Farm-to-Home Harvest Pre-Order Platform**

KrishiHaat is a full-stack, role-based harvest pre-order platform that connects buyers directly with farmers and agricultural producers in Bangladesh. Buyers can explore upcoming harvests, pre-order fresh produce, and pay securely online. Verified operators manage harvest batches, while administrators manage crops, users, transactions, and platform activities.

## Live Website

**Live URL:** https://krishi-haat-client-five.vercel.app/

## Demo Credentials

Use the following accounts to explore the platform. Replace the placeholders with the actual working credentials before submission.

| Role              | Email            | Password            |
| ----------------- | ---------------- | ------------------- |
| Admin             | [Admin Email]    | [Admin Password]    |
| Verified Operator | [Operator Email] | [Operator Password] |
| User (Buyer)      | [User Email]     | [User Password]     |

## Key Features

- **Role-Based Authentication:** Separate access and dashboards for Users, Operators, and Admins.
- **Harvest Batches:** Browse upcoming harvests and view detailed crop, price, availability, and harvest information.
- **Search, Filter & Sort:** Find batches using server-side search, category and district filters, and sorting options.
- **Server-Side Pagination:** Browse harvest batches with URL-based pagination.
- **Pre-Order System:** Place orders with quantity validation and automatic order-total calculation.
- **Online Payments:** Secure payment processing through SSLCommerz Sandbox.
- **Stock Management:** Atomic stock updates after payment validation to prevent overselling.
- **Operator Dashboard:** Manage harvest batches, track orders, and update batch statuses.
- **Admin Dashboard:** Manage crops and users, verify operators, monitor batches and transactions, and view analytics.
- **AI Harvest Assistant:** Get agricultural guidance and personalized harvest recommendations powered by Google Gemini using real-time batch information from the database.
- **Profile Management:** Update profile information and personal details.
- **Responsive Design:** Optimized for desktop, tablet, and mobile devices.

## AI Harvest Assistant

KrishiHaat includes an AI-powered Harvest Assistant that helps buyers with harvest-related questions and finding suitable available harvest batches.

**How it works:**

- **Google Gemini Integration:** Uses Google Gemini API through the Express.js backend. The Gemini API key is stored on the server and is never exposed to the frontend.
- **Real Database Context:** Retrieves relevant harvest batch information from MongoDB and provides it to Gemini as context when answering questions.
- **Harvest Recommendations:** Recommends relevant batches based on the buyer's query, using actual crop names, categories, districts, prices, available quantities, harvest dates, minimum order quantities, and delivery charges.
- **Valid Batch Filtering:** Recommendations only use open batches with available stock and harvest dates that have not passed.
- **KrishiHaat-Specific Responses:** The assistant is instructed to stay focused on agricultural products, harvest information, and the KrishiHaat platform rather than providing unrelated or fabricated batch information.

## Technology Stack

| Area           | Technologies                     |
| -------------- | -------------------------------- |
| Frontend       | Next.js 16, React 19, TypeScript |
| Styling        | Tailwind CSS 4, DaisyUI 5        |
| Animation      | Framer Motion 15                 |
| Authentication | BetterAuth 1.7                   |
| Backend        | Node.js, Express.js              |
| Database       | MongoDB, Mongoose                |
| Authorization  | JWT, Role-Based Access Control   |
| Payment        | SSLCommerz Sandbox               |
| AI Integration | Google Gemini API                |
| Charts         | Recharts                         |

## Frontend npm Packages

Main packages used in the client application:

- `next`
- `react`
- `react-dom`
- `typescript`
- `tailwindcss`
- `daisyui`
- `framer-motion`
- `better-auth`
- `recharts`
- `eslint`
- `eslint-config-next`
- `@tailwindcss/turbopack`
- `@types/node`
- `@types/react`
- `@types/react-dom`

## GitHub Repositories

- **Client (Next.js):** [https://github.com/saikot-shahriyar/krishi-haat-client](https://github.com/saikot-shahriyar/krishi-haat-client)
- **Server (Express.js):** [https://github.com/saikot-shahriyar/krishi-haat-server](https://github.com/saikot-shahriyar/krishi-haat-server)