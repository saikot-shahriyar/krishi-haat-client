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
- **AI Harvest Assistant:** Get agricultural assistance powered by Google Gemini.
- **Profile Management:** Update profile information and personal details.
- **Responsive Design:** Optimized for desktop, tablet, and mobile devices.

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
