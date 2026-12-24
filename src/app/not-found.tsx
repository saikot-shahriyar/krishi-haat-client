import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center px-4 py-16">
      <div className="w-full max-w-xl text-center">
        <div
          className="mx-auto w-full max-w-[420px] overflow-hidden rounded-3xl border border-primary/15 bg-gradient-to-b from-[#eef7f0] via-[#f7fbf6] to-[#f3efe6] p-4 shadow-sm"
          aria-hidden="true"
        >
          <svg viewBox="0 0 420 260" className="mx-auto h-auto w-full" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="kh-sky" x1="210" y1="10" x2="210" y2="150" gradientUnits="userSpaceOnUse">
                <stop stopColor="#dff0e3" />
                <stop offset="1" stopColor="#f6fbf7" />
              </linearGradient>
              <linearGradient id="kh-field-far" x1="210" y1="150" x2="210" y2="220" gradientUnits="userSpaceOnUse">
                <stop stopColor="#8fbe90" />
                <stop offset="1" stopColor="#6ea56f" />
              </linearGradient>
              <linearGradient id="kh-field-near" x1="210" y1="185" x2="210" y2="260" gradientUnits="userSpaceOnUse">
                <stop stopColor="#6a9d63" />
                <stop offset="1" stopColor="#4f8551" />
              </linearGradient>
            </defs>

            {/* Sky */}
            <rect x="0" y="0" width="420" height="170" rx="18" fill="url(#kh-sky)" />

            {/* Sun */}
            <circle cx="332" cy="58" r="24" fill="#f3cf7a" />
            <circle cx="332" cy="58" r="18" fill="#f7de9a" />

            {/* Clouds */}
            <g fill="#ffffff" fillOpacity="0.85">
              <path d="M78 72c0-11 8-20 20-20 8 0 15 4 18 11 2-1 5-2 8-2 9 0 16 7 16 16H78Z" />
              <path d="M228 52c0-9 7-16 16-16 6 0 12 3 14 9 2-1 4-1 6-1 7 0 13 6 13 13h-49Z" />
            </g>

            {/* Distant hills */}
            <path d="M0 150c35-22 70-30 110-20 35 9 58-5 90-18 34-14 72-10 112 10 24 12 58 16 108 6v42H0v-20Z" fill="#b7d6b5" />

            {/* Far field */}
            <path d="M0 168c48 8 86 2 128-10 42-12 76-10 120 2 40 10 86 16 172 2v58H0v-52Z" fill="url(#kh-field-far)" />

            {/* Field rows (far) */}
            <g stroke="#7aa978" strokeWidth="2" strokeLinecap="round">
              <path d="M20 196c38 6 74 1 112-9" />
              <path d="M150 188c40-10 78-8 122 2" />
              <path d="M292 194c34 8 72 10 112 4" />
            </g>

            {/* Barn */}
            <g>
              <path d="M66 122l34-24 34 24v44H66v-44Z" fill="#d97763" />
              <path d="M100 98l34 24v44h-14v-44L100 98Z" fill="#c96552" />
              <path d="M58 124l42-30 42 30" stroke="#8b4a3d" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
              <rect x="92" y="136" width="16" height="30" rx="2" fill="#7a4a35" />
              <rect x="72" y="136" width="10" height="10" rx="1.5" fill="#f6ead7" />
              <rect x="118" y="136" width="10" height="10" rx="1.5" fill="#f6ead7" />
              <path d="M52 166h88" stroke="#8b4a3d" strokeWidth="3" strokeLinecap="round" />
            </g>

            {/* Silo */}
            <g>
              <rect x="142" y="118" width="20" height="48" rx="4" fill="#efe6d8" />
              <ellipse cx="152" cy="118" rx="10" ry="5" fill="#f7f1e8" />
              <path d="M142 166h20" stroke="#cbbda8" strokeWidth="2" />
              <path d="M142 130h20M142 142h20M142 154h20" stroke="#d8ccb9" strokeWidth="1.5" />
            </g>

            {/* Tree */}
            <g>
              <path d="M292 166v-28" stroke="#7a5a3a" strokeWidth="8" strokeLinecap="round" />
              <circle cx="292" cy="122" r="18" fill="#5f9a5a" />
              <circle cx="276" cy="132" r="14" fill="#6eaa66" />
              <circle cx="308" cy="132" r="14" fill="#4f8e52" />
            </g>

            {/* Near field */}
            <path d="M0 206c40 10 82 8 132-6 44-12 88-12 136 2 44 12 90 16 152 6v52H0v-54Z" fill="url(#kh-field-near)" />

            {/* Crop rows (near) */}
            <g stroke="#8fc08a" strokeWidth="2.2" strokeLinecap="round">
              <path d="M0 232c52-16 100-18 150-8 52 10 96 10 150-2 40-8 78-8 120 0" />
              <path d="M0 248c58-14 110-16 160-6 54 10 100 10 154-2 34-8 70-8 106 0" />
            </g>

            {/* Foreground crops */}
            <g>
              {/* Left crop */}
              <path d="M74 250v-44" stroke="#2f7a46" strokeWidth="4" strokeLinecap="round" />
              <path d="M74 224c-14 0-22-8-24-20 14 2 24 8 24 20Z" fill="#7fbd7a" />
              <path d="M74 214c14 0 24-8 26-20-15 1-26 8-26 20Z" fill="#4f9a58" />
              <path d="M74 236c-12 0-18-7-20-16 11 1 20 6 20 16Z" fill="#6cab67" />

              {/* Center crop */}
              <path d="M210 252v-58" stroke="#2a6f42" strokeWidth="4.5" strokeLinecap="round" />
              <path d="M210 216c-18 0-30-10-32-26 18 2 32 10 32 26Z" fill="#86c47f" />
              <path d="M210 204c18 0 30-10 32-26-18 2-32 10-32 26Z" fill="#4f9a58" />
              <path d="M210 232c-15 0-24-8-26-20 14 1 24 8 26 20Z" fill="#72b26d" />
              <path d="M210 228c15 0 24-8 26-20-14 1-24 8-26 20Z" fill="#3f8d52" />

              {/* Right crop */}
              <path d="M346 250v-44" stroke="#2f7a46" strokeWidth="4" strokeLinecap="round" />
              <path d="M346 224c-14 0-22-8-24-20 14 2 24 8 24 20Z" fill="#7fbd7a" />
              <path d="M346 214c14 0 24-8 26-20-15 1-26 8-26 20Z" fill="#4f9a58" />
              <path d="M346 236c12 0 18-7 20-16-11 1-20 6-20 16Z" fill="#5ea261" />
            </g>

            {/* Small path/sign hint */}
            <path d="M196 252c6-16 16-28 30-38" stroke="#d8c7a8" strokeWidth="5" strokeLinecap="round" />
            <path d="M228 214l18-4v14l-18 4v-14Z" fill="#f0d9a8" stroke="#c9a86a" strokeWidth="1.5" />
            <path d="M228 214v34" stroke="#b0895a" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        </div>

        <p className="mt-7 text-sm font-bold tracking-[0.2em] text-primary">404 · PAGE NOT FOUND</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight text-foreground sm:text-5xl">This harvest path ends here.</h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-muted">
          The page may have moved, or the address may be incorrect. Let&apos;s get you back to KrishiHaat.
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/"
            className="inline-flex min-h-11 w-full items-center justify-center rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:w-auto"
          >
            Back to Home
          </Link>
          <Link
            href="/batches"
            className="inline-flex min-h-11 w-full items-center justify-center rounded-md border border-border-strong bg-surface px-5 text-sm font-semibold text-foreground transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:w-auto"
          >
            Explore harvest batches
          </Link>
        </div>
      </div>
    </main>
  );
}
