import { ALLOWED_DOCUMENT_TYPES, MAX_DOCUMENT_BYTES, MIME_BY_EXTENSION } from "./platform-config";

type PiWindow = {
  Pi?: {
    authenticate: (
      scopes: string[],
      onIncomplete: (payment: unknown) => void,
    ) => Promise<{ accessToken: string }>;
  };
};

let tokenPromise: Promise<string | null> | null = null;

/** Reuses the Pi session of the signed-in user so the server can verify who is calling. */
export function getPiToken(): Promise<string | null> {
  if (typeof window === "undefined") return Promise.resolve(null);
  const pi = (window as unknown as PiWindow).Pi;
  if (!pi) return Promise.resolve(null);
  if (!tokenPromise) {
    tokenPromise = pi
      .authenticate(["username"], () => {})
      .then((auth) => auth.accessToken)
      .catch(() => {
        tokenPromise = null;
        return null;
      });
  }
  return tokenPromise;
}

export function resetPiToken() {
  tokenPromise = null;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public code?: string,
  ) {
    super(message);
  }
}

export async function apiFetch(path: string, init: RequestInit = {}, retry = true): Promise<Response> {
  const token = await getPiToken();
  if (!token) throw new ApiError("تعذّر التحقق من هويتك عبر Pi. افتح التطبيق من Pi Browser.", 401, "no-token");
  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${token}`);
  const res = await fetch(path, { ...init, headers, cache: "no-store" });
  if (res.status === 401 && retry) {
    resetPiToken();
    return apiFetch(path, init, false);
  }
  return res;
}

export async function apiGetState<T>(): Promise<T> {
  const res = await apiFetch("/api/platform");
  const text = await res.text();
  let body: Record<string, unknown> = {};
  try {
    body = JSON.parse(text);
  } catch {
    throw new ApiError(`رد غير متوقع (${res.status}): ${text.slice(0, 120)}`, res.status);
  }
  if (!res.ok) {
    throw new ApiError(
      (body.error as string) ?? `خطأ (${res.status}): ${JSON.stringify(body)}`,
      res.status,
      body.status as string | undefined,
    );
  }
  return body as T;
}
export type ActionResult<T = object> = ({ ok: true } & T) | { ok: false; error: string };

export async function apiAction<T = object>(
  type: string,
  payload: Record<string, unknown> = {},
): Promise<ActionResult<T>> {
  try {
    const res = await apiFetch("/api/platform/action", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, ...payload }),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) return { ok: false, error: body.error ?? "تعذّر تنفيذ الإجراء" };
    return body as ActionResult<T>;
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "تعذّر تنفيذ الإجراء" };
  }
}

export async function uploadDocument(requestId: string, file: File): Promise<ActionResult> {
  try {
    const form = new FormData();
    form.set("requestId", requestId);
    form.set("file", file, file.name);
    const res = await apiFetch("/api/platform/documents", { method: "POST", body: form });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) return { ok: false, error: body.error ?? "تعذّر رفع الملف" };
    return { ok: true };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "تعذّر رفع الملف" };
  }
}

export async function fetchDocumentBlob(id: string): Promise<Blob> {
  const res = await apiFetch(`/api/platform/documents?id=${encodeURIComponent(id)}`);
  if (!res.ok) throw new ApiError("تعذّر فتح المستند", res.status);
  return res.blob();
}

/* ---------- file preparation (works on Android, where File.type is often empty) ---------- */

export function detectMime(file: File): string {
  if (file.type) return file.type === "image/jpg" ? "image/jpeg" : file.type;
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  return MIME_BY_EXTENSION[ext] ?? "";
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("decode"));
    };
    img.src = url;
  });
}

/** Shrinks big phone photos so they fit the upload limit. PDFs are never altered. */
export async function prepareFile(file: File): Promise<{ file?: File; error?: string }> {
  const mime = detectMime(file);
  if (!ALLOWED_DOCUMENT_TYPES.includes(mime)) {
    return { error: `«${file.name}»: النوع غير مدعوم. المسموح PDF أو صور JPG وPNG وWEBP.` };
  }
  if (mime === "application/pdf") {
    if (file.size > MAX_DOCUMENT_BYTES) {
      return { error: `«${file.name}»: ملف PDF أكبر من ٣ م.ب. صوّر الصفحات كصور أو قلّل حجمه.` };
    }
    return { file: file.type ? file : new File([file], file.name, { type: mime }) };
  }
  const isHeavy = file.size > 900 * 1024;
  if (!isHeavy) return { file: file.type ? file : new File([file], file.name, { type: mime }) };
  try {
    const img = await loadImage(file);
    const scale = Math.min(1, 1600 / Math.max(img.width, img.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("canvas");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.8));
    if (!blob || blob.size > MAX_DOCUMENT_BYTES) throw new Error("size");
    const name = file.name.replace(/\.[^.]+$/, "") + ".jpg";
    return { file: new File([blob], name, { type: "image/jpeg" }) };
  } catch {
    if (file.size <= MAX_DOCUMENT_BYTES) return { file };
    return { error: `«${file.name}»: تعذّر تصغير الصورة. جرّب صورة أصغر.` };
  }
}
