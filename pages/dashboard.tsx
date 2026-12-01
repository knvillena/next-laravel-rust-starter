import Router, { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { AuthShell, Notice, primaryButton } from "@/components/auth-ui";
import { ApiError, api, type StatusResponse, type User } from "@/lib/api";

export default function Dashboard() {
    const router = useRouter();
    const [user, setUser] = useState<User | null>(null);
    const [resending, setResending] = useState(false);
    const [loggingOut, setLoggingOut] = useState(false);
    const [notice, setNotice] = useState<{
        tone: "ok" | "error";
        text: string;
    } | null>(null);

    useEffect(() => {
        api<User>("/api/user")
            .then(setUser)
            .catch((error) => {
                if (error instanceof ApiError && error.status === 401) {
                    Router.replace("/login");
                } else {
                    setNotice({
                        tone: "error",
                        text:
                            error instanceof ApiError
                                ? error.message
                                : "Something went wrong. Try again.",
                    });
                }
            });
    }, []);

    async function resend() {
        setResending(true);
        setNotice(null);
        try {
            const response = await api<StatusResponse>(
                "/api/email/verification-notification",
                "POST",
            );
            setNotice({ tone: "ok", text: response.status });
        } catch (error) {
            setNotice({
                tone: "error",
                text:
                    error instanceof ApiError
                        ? error.message
                        : "Something went wrong. Try again.",
            });
        }
        setResending(false);
    }

    async function logout() {
        setLoggingOut(true);
        setNotice(null);
        try {
            await api<null>("/api/logout", "POST");
            await Router.push("/");
        } catch (error) {
            setNotice({
                tone: "error",
                text:
                    error instanceof ApiError
                        ? error.message
                        : "Something went wrong. Try again.",
            });
            setLoggingOut(false);
        }
    }

    return (
        <AuthShell title="Dashboard" heading="Dashboard">
            <div className="space-y-5">
                {router.query.verified === "1" && (
                    <Notice tone="ok">Your email address is verified.</Notice>
                )}
                {notice && <Notice tone={notice.tone}>{notice.text}</Notice>}
                {user ? (
                    <>
                        <div className="rounded-xl border border-line bg-paper px-4 py-3">
                            <p className="font-mono text-xs tracking-wide text-muted uppercase">
                                Signed in as
                            </p>
                            <p className="mt-1 text-lg font-semibold">
                                {user.name}
                            </p>
                            <p className="break-all text-muted">{user.email}</p>
                        </div>
                        {user.email_verified_at === null && (
                            <div className="space-y-3">
                                <Notice tone="info">
                                    Verify your email address. We sent a link to{" "}
                                    {user.email}; open it to finish setting up
                                    your account.
                                </Notice>
                                <button
                                    type="button"
                                    onClick={resend}
                                    disabled={resending}
                                    className="w-full rounded-full border border-line px-4 py-2.5 font-medium transition-colors hover:border-flare hover:text-flare disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    {resending
                                        ? "Sending..."
                                        : "Resend verification email"}
                                </button>
                            </div>
                        )}
                        <button
                            type="button"
                            onClick={logout}
                            disabled={loggingOut}
                            className={primaryButton}
                        >
                            {loggingOut ? "Logging out..." : "Log out"}
                        </button>
                    </>
                ) : (
                    !notice && <p className="text-muted">Loading...</p>
                )}
            </div>
        </AuthShell>
    );
}
