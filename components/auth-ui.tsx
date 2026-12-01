import Head from "next/head";
import Link from "next/link";
import { type ReactNode, useEffect, useState } from "react";

export function AuthShell({
    title,
    heading,
    children,
}: {
    title: string;
    heading?: string;
    children: ReactNode;
}) {
    const [theme, setTheme] = useState<"dark" | "light">("dark");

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
                <title>{`${title} | Next.js + Laravel for Rust`}</title>
            </Head>

            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-136 bg-[radial-gradient(var(--line)_1px,transparent_1px)] bg-size-[22px_22px] mask-[linear-gradient(to_bottom,black,transparent)]"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-136 bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,color-mix(in_oklab,var(--flare)_16%,transparent),transparent)]"
            />

            <main className="relative mx-auto max-w-md px-5 pt-8 pb-12 sm:pt-12">
                <header className="mb-10 flex items-center gap-4">
                    <Link
                        href="/"
                        className="font-mono text-sm text-muted transition-colors hover:text-flare"
                    >
                        <span aria-hidden="true" className="text-flare">
                            ←
                        </span>{" "}
                        Next.js + Laravel for Rust
                    </Link>
                    <button
                        type="button"
                        onClick={toggleTheme}
                        aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
                        className="ml-auto inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-ink transition-colors hover:border-flare hover:text-flare"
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
                </header>

                <h1 className="text-4xl leading-[1.05] font-extrabold tracking-tight text-balance">
                    {heading ?? title}
                </h1>

                <div className="mt-8 rounded-3xl border border-line bg-surface p-5 sm:p-8">
                    {children}
                </div>
            </main>
        </div>
    );
}

export function Field({
    id,
    label,
    type = "text",
    value,
    onChange,
    errors,
    autoComplete,
}: {
    id: string;
    label: string;
    type?: "text" | "email" | "password";
    value: string;
    onChange: (value: string) => void;
    errors?: string[];
    autoComplete?: string;
}) {
    return (
        <div>
            <label
                htmlFor={id}
                className="mb-1.5 block font-mono text-xs tracking-wide text-muted uppercase"
            >
                {label}
            </label>
            <input
                id={id}
                name={id}
                type={type}
                value={value}
                onChange={(event) => onChange(event.target.value)}
                autoComplete={autoComplete}
                required
                aria-invalid={errors ? true : undefined}
                aria-describedby={errors ? `${id}-error` : undefined}
                className={`w-full rounded-xl border bg-paper px-3.5 py-2.5 text-ink transition-colors placeholder:text-muted focus-visible:border-flare focus-visible:outline-offset-0 ${
                    errors ? "border-flare" : "border-line"
                }`}
            />
            {errors && (
                <p id={`${id}-error`} className="mt-1.5 text-sm text-flare">
                    {errors.join(" ")}
                </p>
            )}
        </div>
    );
}

export function Notice({
    tone,
    children,
}: {
    tone: "error" | "ok" | "info";
    children: ReactNode;
}) {
    const color =
        tone === "error"
            ? "border-flare text-flare"
            : tone === "ok"
              ? "border-ok text-ok"
              : "border-line text-muted";
    return (
        <p
            role={tone === "error" ? "alert" : "status"}
            className={`rounded-xl border px-4 py-3 text-sm ${color}`}
        >
            {children}
        </p>
    );
}

export const primaryButton =
    "w-full rounded-full bg-ink px-4 py-2.5 font-medium text-paper transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-40";

export const textLink =
    "font-medium underline decoration-line decoration-2 underline-offset-4 transition-colors hover:decoration-flare";
