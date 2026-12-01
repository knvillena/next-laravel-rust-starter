import Link from "next/link";
import { useRouter } from "next/router";
import { type FormEvent, useState } from "react";
import {
    AuthShell,
    Field,
    Notice,
    primaryButton,
    textLink,
} from "@/components/auth-ui";
import { ApiError, api, type StatusResponse } from "@/lib/api";

export default function ResetPassword() {
    const router = useRouter();
    const token = String(router.query.token ?? "");
    const queryEmail = String(router.query.email ?? "");
    const [email, setEmail] = useState<string | null>(null);
    const [password, setPassword] = useState("");
    const [passwordConfirmation, setPasswordConfirmation] = useState("");
    const [errors, setErrors] = useState<Record<string, string[]>>({});
    const [message, setMessage] = useState<string | null>(null);
    const [status, setStatus] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);

    async function submit(event: FormEvent) {
        event.preventDefault();
        setSubmitting(true);
        setErrors({});
        setMessage(null);
        try {
            const response = await api<StatusResponse>(
                "/api/reset-password",
                "POST",
                {
                    token,
                    email: email ?? queryEmail,
                    password,
                    password_confirmation: passwordConfirmation,
                },
            );
            setStatus(response.status);
        } catch (error) {
            if (error instanceof ApiError && error.status === 422) {
                setErrors(error.errors);
                setMessage(
                    error.errors.token ? error.errors.token.join(" ") : null,
                );
            } else {
                setMessage(
                    error instanceof ApiError
                        ? error.message
                        : "Something went wrong. Try again.",
                );
            }
        }
        setSubmitting(false);
    }

    return (
        <AuthShell title="Reset password" heading="Choose a new password">
            {status ? (
                <div className="space-y-5">
                    <Notice tone="ok">{status}</Notice>
                    <Link
                        href="/login"
                        className="block w-full rounded-full bg-ink px-4 py-2.5 text-center font-medium text-paper transition-opacity hover:opacity-80"
                    >
                        Continue to log in
                    </Link>
                </div>
            ) : (
                <form onSubmit={submit} className="space-y-5">
                    {message && <Notice tone="error">{message}</Notice>}
                    <Field
                        id="email"
                        label="Email"
                        type="email"
                        value={email ?? queryEmail}
                        onChange={setEmail}
                        errors={errors.email}
                        autoComplete="email"
                    />
                    <Field
                        id="password"
                        label="New password"
                        type="password"
                        value={password}
                        onChange={setPassword}
                        errors={errors.password}
                        autoComplete="new-password"
                    />
                    <Field
                        id="password_confirmation"
                        label="Confirm new password"
                        type="password"
                        value={passwordConfirmation}
                        onChange={setPasswordConfirmation}
                        errors={errors.password_confirmation}
                        autoComplete="new-password"
                    />
                    <button
                        type="submit"
                        disabled={submitting || !router.isReady}
                        className={primaryButton}
                    >
                        {submitting ? "Resetting..." : "Reset password"}
                    </button>
                    <p className="text-center text-sm text-muted">
                        <Link href="/login" className={`${textLink} text-ink`}>
                            Back to log in
                        </Link>
                    </p>
                </form>
            )}
        </AuthShell>
    );
}
