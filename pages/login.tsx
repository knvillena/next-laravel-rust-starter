import Link from "next/link";
import Router from "next/router";
import { type FormEvent, useEffect, useState } from "react";
import {
    AuthShell,
    Field,
    Notice,
    primaryButton,
    textLink,
} from "@/components/auth-ui";
import { ApiError, api, type User } from "@/lib/api";

export default function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [remember, setRemember] = useState(false);
    const [errors, setErrors] = useState<Record<string, string[]>>({});
    const [message, setMessage] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        api<User>("/api/user")
            .then(() => Router.replace("/dashboard"))
            .catch(() => {});
    }, []);

    async function submit(event: FormEvent) {
        event.preventDefault();
        setSubmitting(true);
        setErrors({});
        setMessage(null);
        try {
            await api<User>("/api/login", "POST", {
                email,
                password,
                remember,
            });
            await Router.push("/dashboard");
        } catch (error) {
            if (error instanceof ApiError && error.status === 422) {
                setErrors(error.errors);
            } else {
                setMessage(
                    error instanceof ApiError
                        ? error.message
                        : "Something went wrong. Try again.",
                );
            }
            setSubmitting(false);
        }
    }

    return (
        <AuthShell title="Log in" heading="Welcome back">
            <form onSubmit={submit} className="space-y-5">
                {message && <Notice tone="error">{message}</Notice>}
                <Field
                    id="email"
                    label="Email"
                    type="email"
                    value={email}
                    onChange={setEmail}
                    errors={errors.email}
                    autoComplete="email"
                />
                <Field
                    id="password"
                    label="Password"
                    type="password"
                    value={password}
                    onChange={setPassword}
                    errors={errors.password}
                    autoComplete="current-password"
                />
                <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
                    <label className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            checked={remember}
                            onChange={(event) =>
                                setRemember(event.target.checked)
                            }
                            className="size-4 accent-flare"
                        />
                        Remember me
                    </label>
                    <Link href="/forgot-password" className={textLink}>
                        Forgot your password?
                    </Link>
                </div>
                <button
                    type="submit"
                    disabled={submitting}
                    className={primaryButton}
                >
                    {submitting ? "Logging in..." : "Log in"}
                </button>
            </form>
            <p className="mt-6 text-center text-sm text-muted">
                No account yet?{" "}
                <Link href="/register" className={`${textLink} text-ink`}>
                    Register
                </Link>
            </p>
        </AuthShell>
    );
}
