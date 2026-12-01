import Link from "next/link";
import { type FormEvent, useState } from "react";
import {
    AuthShell,
    Field,
    Notice,
    primaryButton,
    textLink,
} from "@/components/auth-ui";
import { ApiError, api, type StatusResponse } from "@/lib/api";

export default function ForgotPassword() {
    const [email, setEmail] = useState("");
    const [errors, setErrors] = useState<Record<string, string[]>>({});
    const [message, setMessage] = useState<string | null>(null);
    const [status, setStatus] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);

    async function submit(event: FormEvent) {
        event.preventDefault();
        setSubmitting(true);
        setErrors({});
        setMessage(null);
        setStatus(null);
        try {
            const response = await api<StatusResponse>(
                "/api/forgot-password",
                "POST",
                { email },
            );
            setStatus(response.status);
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
        }
        setSubmitting(false);
    }

    return (
        <AuthShell title="Forgot password" heading="Reset your password">
            <p className="mb-5 text-muted">
                Enter your email and we will send you a link to choose a new
                password.
            </p>
            <form onSubmit={submit} className="space-y-5">
                {message && <Notice tone="error">{message}</Notice>}
                {status && <Notice tone="ok">{status}</Notice>}
                <Field
                    id="email"
                    label="Email"
                    type="email"
                    value={email}
                    onChange={setEmail}
                    errors={errors.email}
                    autoComplete="email"
                />
                <button
                    type="submit"
                    disabled={submitting}
                    className={primaryButton}
                >
                    {submitting ? "Sending..." : "Email reset link"}
                </button>
            </form>
            <p className="mt-6 text-center text-sm text-muted">
                Remembered it?{" "}
                <Link href="/login" className={`${textLink} text-ink`}>
                    Back to log in
                </Link>
            </p>
        </AuthShell>
    );
}
