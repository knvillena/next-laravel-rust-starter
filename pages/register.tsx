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

export default function Register() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [passwordConfirmation, setPasswordConfirmation] = useState("");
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
            await api<User>("/api/register", "POST", {
                name,
                email,
                password,
                password_confirmation: passwordConfirmation,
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
        <AuthShell title="Register" heading="Create an account">
            <form onSubmit={submit} className="space-y-5">
                {message && <Notice tone="error">{message}</Notice>}
                <Field
                    id="name"
                    label="Name"
                    value={name}
                    onChange={setName}
                    errors={errors.name}
                    autoComplete="name"
                />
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
                    autoComplete="new-password"
                />
                <Field
                    id="password_confirmation"
                    label="Confirm password"
                    type="password"
                    value={passwordConfirmation}
                    onChange={setPasswordConfirmation}
                    errors={errors.password_confirmation}
                    autoComplete="new-password"
                />
                <button
                    type="submit"
                    disabled={submitting}
                    className={primaryButton}
                >
                    {submitting ? "Creating account..." : "Register"}
                </button>
            </form>
            <p className="mt-6 text-center text-sm text-muted">
                Already registered?{" "}
                <Link href="/login" className={`${textLink} text-ink`}>
                    Log in
                </Link>
            </p>
        </AuthShell>
    );
}
