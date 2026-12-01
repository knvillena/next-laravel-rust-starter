import Head from "next/head";
import Link from "next/link";
import { useEffect, useState } from "react";
import { API_URL, api, type User } from "@/lib/api";

type VersionResponse = { laravel: string };

type Status =
    | { state: "loading" }
    | { state: "connected"; version: string }
    | { state: "unreachable" };

const places = [
    {
        path: "pages/",
        note: "Next.js pages. This welcome page is pages/index.tsx.",
    },
    {
        path: "backend/src/routes/api.rs",
        note: "API routes, including GET /api/version.",
    },
    {
        path: "backend/src/http/handlers/",
        note: "Request handlers, organized by resource.",
    },
    {
        path: "backend/database/migrations/",
        note: "SQL migrations for the database.",
    },
    {
        path: "deploy/nginx.conf",
        note: "Local HTTPS proxy for the frontend and the API.",
    },
];

const links = [
    { href: "https://laravel.com/rust", label: "Laravel for Rust" },
    { href: "https://docs.rs/laravel-rust", label: "API docs on docs.rs" },
    {
        href: "https://github.com/laravel/rust-framework",
        label: "GitHub repository",
    },
    {
        href: "https://nextjs.org/docs/pages",
        label: "Next.js Pages Router docs",
    },
];

function Command({ children }: { children: string }) {
    return (
        <pre className="overflow-x-auto rounded-lg bg-code-bg px-4 py-3 font-mono text-sm text-code-fg">
            <code>
                <span aria-hidden="true" className="select-none text-flare">
                    ${" "}
                </span>
                {children}
            </code>
        </pre>
    );
}

function BackendStatus({ onRetry }: { onRetry: () => void }) {
    const [status, setStatus] = useState<Status>({ state: "loading" });

    useEffect(() => {
        const controller = new AbortController();

        async function checkVersion() {
            try {
                const response = await fetch(`${API_URL}/api/version`, {
                    signal: controller.signal,
                });
                if (!response.ok) {
                    throw new Error(`Unexpected status ${response.status}`);
                }
                const body: VersionResponse = await response.json();
                setStatus({ state: "connected", version: body.laravel });
            } catch {
                if (!controller.signal.aborted) {
                    setStatus({ state: "unreachable" });
                }
            }
        }

        checkVersion();

        return () => controller.abort();
    }, []);

    return (
        <section
            aria-labelledby="backend-heading"
            className="rounded-3xl border border-line bg-surface p-5 sm:p-8"
        >
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 id="backend-heading" className="text-xl font-semibold">
                    Backend connection
                </h2>
                <div className="flex items-center gap-3">
                    <output className="inline-flex items-center gap-2 rounded-full border border-line px-3 py-1 text-sm">
                        <span
                            aria-hidden="true"
                            className={`size-2 rounded-full ${
                                status.state === "connected"
                                    ? "bg-ok"
                                    : status.state === "unreachable"
                                      ? "bg-flare"
                                      : "bg-muted motion-safe:animate-pulse"
                            }`}
                        />
                        {status.state === "connected"
                            ? "Connected"
                            : status.state === "unreachable"
                              ? "Unreachable"
                              : "Checking"}
                    </output>
                    <button
                        type="button"
                        onClick={onRetry}
                        disabled={status.state === "loading"}
                        className="rounded-full bg-ink px-4 py-1.5 text-sm font-medium text-paper transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        Retry
                    </button>
                </div>
            </div>

            <div className="mt-8 flex items-center gap-3 sm:gap-5">
                <div className="shrink-0 rounded-xl border border-line bg-paper px-3 py-3 sm:px-5 sm:py-4">
                    <p className="text-sm text-muted">Frontend</p>
                    <p className="font-semibold">Next.js</p>
                </div>

                <div className="relative h-0.5 min-w-8 flex-1">
                    {status.state === "loading" && (
                        <div className="h-full w-full bg-[repeating-linear-gradient(90deg,var(--muted)_0_8px,transparent_8px_16px)] bg-size-[16px_100%] motion-safe:animate-wire-flow" />
                    )}
                    {status.state === "connected" && (
                        <>
                            <div className="h-full w-full bg-ok" />
                            <span className="absolute top-1/2 left-1/2 size-3 -translate-y-1/2 rounded-full bg-flare motion-safe:animate-wire-packet" />
                        </>
                    )}
                    {status.state === "unreachable" && (
                        <div className="h-full w-full bg-[linear-gradient(90deg,var(--flare)_0_30%,transparent_30%_70%,var(--flare)_70%)]" />
                    )}
                </div>

                <div className="min-w-0 rounded-xl border border-line bg-paper px-3 py-3 sm:px-5 sm:py-4">
                    <p className="text-sm text-muted">Backend</p>
                    <p className="font-semibold">Laravel for Rust</p>
                    <p className="mt-1 font-mono text-2xl tabular-nums sm:text-3xl">
                        {status.state === "connected"
                            ? status.version
                            : status.state === "loading"
                              ? "..."
                              : "n/a"}
                    </p>
                </div>
            </div>

            <div className="mt-6 space-y-3 border-t border-line pt-5 text-muted">
                {status.state === "loading" && (
                    <p>
                        Requesting{" "}
                        <code className="break-all font-mono text-ink">
                            {API_URL}/api/version
                        </code>
                    </p>
                )}
                {status.state === "connected" && (
                    <p>
                        Connected to{" "}
                        <code className="break-all font-mono text-ink">
                            {API_URL}
                        </code>
                        . Laravel for Rust {status.version} answered GET
                        /api/version.
                    </p>
                )}
                {status.state === "unreachable" && (
                    <>
                        <p>
                            No version came back from{" "}
                            <code className="break-all font-mono text-ink">
                                {API_URL}/api/version
                            </code>
                            . Start the backend, then retry.
                        </p>
                        <Command>cd backend && npm run dev</Command>
                        <p className="text-sm">
                            The backend runs somewhere else? Set{" "}
                            <code className="font-mono text-ink">
                                NEXT_PUBLIC_API_URL
                            </code>{" "}
                            in{" "}
                            <code className="font-mono text-ink">
                                .env.local
                            </code>{" "}
                            and restart the frontend.
                        </p>
                    </>
                )}
            </div>
        </section>
    );
}

export default function Home() {
    const [attempt, setAttempt] = useState(0);
    const [theme, setTheme] = useState<"dark" | "light">("dark");
    const [user, setUser] = useState<User | null | undefined>(undefined);

    useEffect(() => {
        api<User>("/api/user")
            .then(setUser)
            .catch(() => setUser(null));
    }, []);

    useEffect(() => {
        setTheme(
            document.documentElement.dataset.theme === "light"
                ? "light"
                : "dark",
        );
    }, []);

    function toggleTheme() {
        const next = theme === "dark" ? "light" : "dark";
        if (next === "light") {
            document.documentElement.dataset.theme = "light";
        } else {
            delete document.documentElement.dataset.theme;
        }
        try {
            localStorage.setItem("theme", next);
        } catch {}
        setTheme(next);
    }

    return (
        <div className="relative min-h-screen overflow-x-clip bg-paper font-sans text-ink antialiased">
            <Head>
                <title>Next.js + Laravel for Rust</title>
                <meta
                    name="description"
                    content="A boilerplate pairing a Next.js frontend with a Laravel for Rust API. This page calls the backend and shows its version live."
                />
            </Head>

            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-136 bg-[radial-gradient(var(--line)_1px,transparent_1px)] bg-size-[22px_22px] mask-[linear-gradient(to_bottom,black,transparent)]"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-136 bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,color-mix(in_oklab,var(--flare)_16%,transparent),transparent)]"
            />

            <main className="relative mx-auto max-w-4xl px-5 pt-16 pb-12 sm:pt-24">
                <header>
                    <div className="mb-8 flex items-center gap-4">
                        <svg
                            role="img"
                            aria-label="Next.js"
                            viewBox="0 0 40 40"
                            fill="none"
                            className="size-12 rounded-full ring-1 ring-line sm:size-14"
                        >
                            <circle cx="20" cy="20" r="20" fill="#000" />
                            <g transform="translate(8.5, 13)">
                                <path
                                    d="M13.3 15.2 L2.34 1 V12.6"
                                    stroke="url(#next-mark-diagonal)"
                                    strokeWidth="1.86"
                                    mask="url(#next-mark-mask)"
                                />
                                <path
                                    d="M11.825 1.5 V13.1"
                                    stroke="url(#next-mark-stem)"
                                    strokeWidth="1.86"
                                />
                            </g>
                            <defs>
                                <linearGradient
                                    id="next-mark-diagonal"
                                    x1="9.95555"
                                    y1="11.1226"
                                    x2="15.4778"
                                    y2="17.9671"
                                    gradientUnits="userSpaceOnUse"
                                >
                                    <stop stopColor="white" />
                                    <stop
                                        offset="0.604072"
                                        stopColor="white"
                                        stopOpacity="0"
                                    />
                                    <stop
                                        offset="1"
                                        stopColor="white"
                                        stopOpacity="0"
                                    />
                                </linearGradient>
                                <linearGradient
                                    id="next-mark-stem"
                                    x1="11.8222"
                                    y1="1.40039"
                                    x2="11.791"
                                    y2="9.62542"
                                    gradientUnits="userSpaceOnUse"
                                >
                                    <stop stopColor="white" />
                                    <stop
                                        offset="1"
                                        stopColor="white"
                                        stopOpacity="0"
                                    />
                                </linearGradient>
                                <mask id="next-mark-mask">
                                    <rect
                                        width="100%"
                                        height="100%"
                                        fill="white"
                                    />
                                    <rect width="5" height="1.5" fill="black" />
                                </mask>
                            </defs>
                        </svg>
                        <span
                            aria-hidden="true"
                            className="font-mono text-2xl text-muted"
                        >
                            +
                        </span>
                        <svg
                            role="img"
                            aria-label="Laravel"
                            viewBox="141.6 77.7 184.2 189.6"
                            fill="#ff2d20"
                            className="size-12 sm:size-14"
                        >
                            <path d="M325.683,120.592c-0.024-0.088-0.073-0.165-0.104-0.25c-0.058-0.157-0.108-0.316-0.191-0.46 c-0.056-0.097-0.137-0.176-0.203-0.265c-0.087-0.117-0.161-0.242-0.265-0.345c-0.085-0.086-0.194-0.148-0.29-0.223 c-0.109-0.085-0.206-0.182-0.327-0.252c0,0-0.001,0-0.002-0.001c-0.001,0-0.001-0.001-0.002-0.002L288.651,98.27 c-0.917-0.528-2.047-0.528-2.964,0l-35.647,20.522c-0.001,0-0.001,0.001-0.002,0.002c-0.001,0-0.002,0-0.002,0.001 c-0.121,0.07-0.219,0.167-0.327,0.252c-0.096,0.075-0.205,0.138-0.29,0.223c-0.103,0.103-0.178,0.228-0.265,0.345 c-0.066,0.089-0.147,0.169-0.203,0.265c-0.083,0.144-0.133,0.304-0.191,0.46c-0.031,0.085-0.08,0.162-0.104,0.25 c-0.067,0.249-0.103,0.51-0.103,0.776v38.979l-29.706,17.103v-76.255c0-0.265-0.036-0.526-0.103-0.776 c-0.024-0.088-0.073-0.165-0.104-0.25c-0.058-0.157-0.108-0.316-0.191-0.46c-0.056-0.097-0.137-0.176-0.203-0.265 c-0.087-0.117-0.161-0.242-0.265-0.345c-0.085-0.086-0.194-0.148-0.29-0.223c-0.109-0.085-0.206-0.182-0.327-0.252 c0,0-0.001,0-0.002-0.001c-0.001,0-0.001-0.001-0.002-0.002l-35.647-20.523c-0.917-0.528-2.047-0.528-2.964,0l-35.647,20.523 c-0.001,0-0.001,0.001-0.002,0.002c-0.001,0-0.002,0-0.002,0.001c-0.121,0.07-0.219,0.167-0.327,0.252 c-0.096,0.075-0.205,0.138-0.29,0.223c-0.103,0.103-0.178,0.228-0.265,0.345c-0.066,0.089-0.147,0.169-0.203,0.265 c-0.083,0.144-0.133,0.304-0.191,0.46c-0.031,0.085-0.08,0.162-0.104,0.25c-0.067,0.249-0.103,0.51-0.103,0.776v122.09 c0,1.063,0.568,2.044,1.489,2.575l71.293,41.045c0.156,0.089,0.324,0.143,0.49,0.202c0.078,0.028,0.15,0.074,0.23,0.095 c0.249,0.066,0.506,0.1,0.762,0.1c0.256,0,0.512-0.033,0.762-0.1c0.069-0.018,0.132-0.059,0.2-0.083 c0.176-0.061,0.354-0.119,0.519-0.214l71.293-41.045c0.921-0.53,1.489-1.512,1.489-2.575v-38.979l34.158-19.666 c0.921-0.53,1.489-1.512,1.489-2.575v-40.697C325.786,121.102,325.751,120.841,325.683,120.592z M215.87,219.867l-29.648-16.779 l31.136-17.926c0,0,0,0,0.001-0.001l34.164-19.669l29.674,17.084l-21.772,12.428L215.87,219.867z M284.199,143.608v33.841 l-12.475-7.182l-17.231-9.92v-33.841l12.475,7.182L284.199,143.608z M287.169,104.273l29.693,17.095l-29.693,17.095l-29.693-17.095 L287.169,104.273z M195.675,190.789l-12.475,7.182v-74.538l17.231-9.92l12.475-7.182v74.537L195.675,190.789z M180.229,84.098 l29.693,17.095l-29.693,17.095l-29.693-17.095L180.229,84.098z M147.553,106.332l12.475,7.182l17.231,9.92v79.676 c0,0.002,0.001,0.003,0.001,0.005s-0.001,0.004-0.001,0.006c0,0.114,0.032,0.221,0.045,0.333c0.017,0.146,0.021,0.294,0.059,0.434 c0.001,0.002,0.001,0.005,0.002,0.007c0.032,0.117,0.094,0.222,0.14,0.334c0.051,0.124,0.088,0.255,0.156,0.371 c0.001,0.003,0.002,0.006,0.004,0.009c0.061,0.105,0.149,0.191,0.222,0.288c0.081,0.105,0.149,0.22,0.244,0.314 c0.003,0.003,0.005,0.007,0.008,0.01c0.084,0.083,0.19,0.142,0.284,0.215c0.106,0.083,0.202,0.178,0.32,0.247 c0.004,0.002,0.009,0.003,0.013,0.005c0.004,0.002,0.007,0.006,0.011,0.008l34.139,19.321v34.175l-65.352-37.625V106.332z M284.199,221.567l-65.352,37.625v-34.182l48.399-27.628l16.953-9.677V221.567z M319.845,160.347l-29.706,17.102v-33.841 l17.231-9.92l12.475-7.182V160.347z" />
                        </svg>
                        <nav
                            aria-label="Account"
                            className="ml-auto flex min-w-0 items-center gap-3 text-sm font-medium whitespace-nowrap sm:gap-4"
                        >
                            {user === null && (
                                <>
                                    <Link
                                        href="/login"
                                        className="transition-colors hover:text-flare"
                                    >
                                        Log in
                                    </Link>
                                    <Link
                                        href="/register"
                                        className="text-flare transition-opacity hover:opacity-80 sm:rounded-full sm:bg-ink sm:px-3.5 sm:py-1.5 sm:text-paper"
                                    >
                                        Register
                                    </Link>
                                </>
                            )}
                            {user && (
                                <Link
                                    href="/dashboard"
                                    className="truncate transition-colors hover:text-flare"
                                >
                                    {user.name}
                                </Link>
                            )}
                        </nav>
                        <button
                            type="button"
                            onClick={toggleTheme}
                            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
                            className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-ink transition-colors hover:border-flare hover:text-flare"
                        >
                            {theme === "dark" ? (
                                <svg
                                    aria-hidden="true"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    className="size-5"
                                >
                                    <circle cx="12" cy="12" r="4" />
                                    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
                                </svg>
                            ) : (
                                <svg
                                    aria-hidden="true"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    className="size-5"
                                >
                                    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                                </svg>
                            )}
                        </button>
                    </div>
                    <h1 className="text-[clamp(2.25rem,6vw,3.75rem)] leading-[1.05] font-extrabold tracking-tight text-balance">
                        Next.js +{" "}
                        <span className="whitespace-nowrap">
                            Laravel for Rust
                        </span>
                    </h1>
                    <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted sm:text-xl">
                        A boilerplate with a React frontend and a Rust API,
                        already wired together. Start both servers and this page
                        checks the connection for you.
                    </p>
                </header>

                <div className="mt-12 sm:mt-16">
                    <BackendStatus
                        key={attempt}
                        onRetry={() => setAttempt((count) => count + 1)}
                    />
                </div>

                <section aria-labelledby="start-heading" className="mt-20">
                    <h2
                        id="start-heading"
                        className="text-2xl font-semibold tracking-tight"
                    >
                        Quick start
                    </h2>
                    <p className="mt-2 max-w-xl text-muted">
                        Run each server in its own terminal.
                    </p>
                    <ol className="mt-6 grid gap-4 md:grid-cols-2">
                        <li className="min-w-0 rounded-2xl border border-line bg-surface p-5">
                            <p className="font-semibold">
                                <span className="mr-2 font-mono text-flare">
                                    1
                                </span>
                                Start the backend
                            </p>
                            <p className="mt-1 mb-4 text-sm text-muted">
                                Serves the API on http://localhost:8000.
                            </p>
                            <Command>cd backend && npm run dev</Command>
                        </li>
                        <li className="min-w-0 rounded-2xl border border-line bg-surface p-5">
                            <p className="font-semibold">
                                <span className="mr-2 font-mono text-flare">
                                    2
                                </span>
                                Start the frontend
                            </p>
                            <p className="mt-1 mb-4 text-sm text-muted">
                                Run it from the repo root.
                            </p>
                            <Command>pnpm dev</Command>
                        </li>
                    </ol>
                    <p className="mt-5 max-w-2xl text-sm leading-relaxed text-muted">
                        Want local HTTPS? Proxy both servers with the config in{" "}
                        <code className="font-mono text-ink">
                            deploy/nginx.conf
                        </code>
                        . Copy{" "}
                        <code className="font-mono text-ink">.env.example</code>{" "}
                        to{" "}
                        <code className="font-mono text-ink">.env.local</code>{" "}
                        to point the frontend at a different API address.
                    </p>
                </section>

                <section aria-labelledby="places-heading" className="mt-20">
                    <h2
                        id="places-heading"
                        className="text-2xl font-semibold tracking-tight"
                    >
                        Where things live
                    </h2>
                    <dl className="mt-6 border-t border-line">
                        {places.map((place) => (
                            <div
                                key={place.path}
                                className="grid gap-1 border-b border-line py-4 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-6"
                            >
                                <dt className="font-mono text-sm break-all">
                                    {place.path}
                                </dt>
                                <dd className="text-muted">{place.note}</dd>
                            </div>
                        ))}
                    </dl>
                </section>

                <footer className="mt-20 flex flex-wrap gap-x-6 gap-y-3 border-t border-line pt-6 text-sm">
                    {links.map((link) => (
                        <a
                            key={link.href}
                            href={link.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-medium underline decoration-line decoration-2 underline-offset-4 transition-colors hover:decoration-flare"
                        >
                            {link.label}
                        </a>
                    ))}
                </footer>
            </main>
        </div>
    );
}
