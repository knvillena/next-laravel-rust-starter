export const API_URL = (
    process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"
).replace(/\/+$/, "");

export type User = {
    id: number;
    name: string;
    email: string;
    email_verified_at: string | null;
    created_at: string;
    updated_at: string;
};

export type StatusResponse = { status: string };

type ErrorBody = {
    message?: string;
    errors?: Record<string, string[]>;
};

export class ApiError extends Error {
    status: number;
    errors: Record<string, string[]>;

    constructor(
        status: number,
        message: string,
        errors: Record<string, string[]> = {},
    ) {
        super(message);
        this.status = status;
        this.errors = errors;
    }
}

function xsrfToken() {
    const cookie = document.cookie
        .split("; ")
        .find((entry) => entry.startsWith("XSRF-TOKEN="));
    return cookie
        ? decodeURIComponent(cookie.slice("XSRF-TOKEN=".length))
        : null;
}

async function send(path: string, method: string, body?: unknown) {
    const headers: Record<string, string> = { Accept: "application/json" };
    if (body !== undefined) {
        headers["Content-Type"] = "application/json";
    }
    const token = xsrfToken();
    if (token) {
        headers["X-XSRF-TOKEN"] = token;
    }
    try {
        return await fetch(`${API_URL}${path}`, {
            method,
            headers,
            credentials: "include",
            body: body === undefined ? undefined : JSON.stringify(body),
        });
    } catch {
        throw new ApiError(0, "Could not reach the server. Try again.");
    }
}

export async function api<T>(
    path: string,
    method = "GET",
    body?: unknown,
): Promise<T> {
    if (method !== "GET" && !xsrfToken()) {
        await send("/api/user", "GET");
    }
    const response = await send(path, method, body);
    const data = await response.json().catch(() => null);
    if (!response.ok) {
        const error: ErrorBody = data ?? {};
        throw new ApiError(
            response.status,
            error.message ?? "Something went wrong. Try again.",
            error.errors,
        );
    }
    return data;
}
