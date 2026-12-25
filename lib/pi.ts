"use client";

import { PI_NETWORK_CONFIG } from "@/lib/system-config";
import type { PiAuthResult, UserStateRecord } from "@/lib/sdklite-types";

export type PiUser = PiAuthResult["user"];

export interface PiAuthApi {
  login: () => Promise<PiUser>;
  getUser: () => PiUser | null;
  getToken: () => string | null;
  isLoggedIn: () => boolean;
  reset: () => void;
}

export interface PiUserStateApi {
  get: (key: string) => Promise<UserStateRecord | null>;
  set: (key: string, blob: Record<string, unknown>) => Promise<void>;
  delete: (key: string) => Promise<void>;
  keys: () => Promise<string[]>;
}

export interface PiSdk {
  auth: PiAuthApi;
  userState: PiUserStateApi;
}

export interface PiBackendError extends Error {
  name: "PiBackendError";
  status: number;
  data: unknown;
}

const AUTH_SCOPES = ["username", "payments"];
const REQUEST_TIMEOUT_MS = 10_000;
const USER_STATE_BASE_PATH = "/pi/user-state/v1";

interface RequestOptions extends RequestInit {
  headers?: Record<string, string>;
}

interface AuthSession {
  api: PiAuthApi;
  headers: () => Record<string, string>;
  ensureLoggedIn: () => Promise<void>;
}

function parseBody(text: string): unknown {
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

async function request<T>(path: string, init: RequestOptions = {}): Promise<T> {
  const response = await fetch(`${PI_NETWORK_CONFIG.BACKEND_URL}${path}`, {
    ...init,
    headers: {
      ...(init.body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...(init.headers ?? {}),
    },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });

  const data = parseBody(await response.text());

  if (!response.ok) {
    const error = new Error(
      `Pi backend request failed: ${response.status} ${response.statusText}`,
    ) as PiBackendError;
    error.name = "PiBackendError";
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data as T;
}

function createAuth(): AuthSession {
  let user: PiUser | null = null;
  let sessionToken: string | null = null;
  let inflight: Promise<PiUser> | null = null;
  const onIncompletePaymentFound = () => {};

  async function authenticate(): Promise<PiUser> {
    if (typeof window === "undefined" || !window.Pi) {
      throw new Error("Pi SDK is not available in this environment");
    }

    const result = await window.Pi.authenticate(AUTH_SCOPES, onIncompletePaymentFound);
    sessionToken = result.accessToken;
    user = result.user;
    return user;
  }

  function login(): Promise<PiUser> {
    if (user) return Promise.resolve(user);
    if (inflight) return inflight;

    inflight = authenticate().finally(() => {
      inflight = null;
    });
    return inflight;
  }

  function headers(): Record<string, string> {
    return sessionToken ? { Authorization: `Bearer ${sessionToken}` } : {};
  }

  async function ensureLoggedIn(): Promise<void> {
    if (!user) await login();
  }

  function reset(): void {
    user = null;
    sessionToken = null;
    inflight = null;
  }

  return {
    api: {
      login,
      getUser: () => user,
      getToken: () => sessionToken,
      isLoggedIn: () => user !== null,
      reset,
    },
    headers,
    ensureLoggedIn,
  };
}

function createUserState(auth: AuthSession): PiUserStateApi {
  async function authedRequest<T>(path: string, init: RequestOptions): Promise<T> {
    await auth.ensureLoggedIn();
    return request<T>(`${USER_STATE_BASE_PATH}${path}`, {
      ...init,
      headers: { ...(init.headers ?? {}), ...auth.headers() },
    });
  }

  return {
    get: (key) =>
      authedRequest<UserStateRecord | null>(`/${encodeURIComponent(key)}`, { method: "GET" }),
    set: async (key, blob) => {
      await authedRequest<null>(`/${encodeURIComponent(key)}`, {
        method: "PUT",
        body: JSON.stringify(blob),
      });
    },
    delete: async (key) => {
      await authedRequest<null>(`/${encodeURIComponent(key)}`, { method: "DELETE" });
    },
    keys: () => authedRequest<string[]>("/", { method: "GET" }),
  };
}

function buildPiClient(): PiSdk {
  const auth = createAuth();
  return Object.freeze({
    auth: Object.freeze(auth.api),
    userState: Object.freeze(createUserState(auth)),
  });
}

export const pi: PiSdk = buildPiClient();
