"use client";

import { createContext, useCallback, useContext, useMemo, type ReactNode } from "react";
import useSWR from "swr";
import { usePiAuth } from "@/contexts/pi-auth-context";
import {
  ApiError,
  apiAction,
  apiGetState,
  uploadDocument,
  type ActionResult,
} from "@/lib/platform-api";
import { EMPTY_SUMMARY } from "@/lib/reports";
import { STATUS_META } from "@/lib/platform-config";
import type {
  ApplicantType,
  AuditEntry,
  BackupMeta,
  CategoryId,
  HelpRequest,
  PublicCase,
  ReportSummary,
  RequestStatus,
  StaffAccount,
  StaffPermissions,
  StaffRole,
  SupportMessage,
  UserRecord,
} from "@/lib/types";

export interface NotificationItem {
  id: string;
  requestId: string;
  requestTitle: string;
  status: RequestStatus;
  text: string;
  at: string;
  unread: boolean;
}

export interface SubmitInput {
  applicantType: ApplicantType;
  representativeName: string;
  relationOrAuthority: string;
  hasPiAccount: boolean;
  title: string;
  category: CategoryId;
  otherCategory: string;
  governorate: string;
  details: string;
  consentPublic: boolean;
  exemptionReason: string;
}

interface ServerState {
  status: "ok";
  founderConfigured: boolean;
  me: { uid: string; username: string; blocked: boolean; seenAt: string };
  role: StaffRole | null;
  actor: StaffAccount | null;
  requests: HelpRequest[];
  publicCases: PublicCase[];
  summary: ReportSummary;
  audit: AuditEntry[];
  staff: StaffAccount[];
  backups: BackupMeta[];
  users: UserRecord[];
  messages: SupportMessage[];
  enabledGovernorates?: string[];
}

export type ConnectionStatus =
  | "loading"
  | "ok"
  | "unconfigured"
  | "no-identity"
  | "error";

interface PlatformContextValue {
  ready: boolean;
  connection: ConnectionStatus;
  connectionMessage: string;
  founderConfigured: boolean;
  me: { uid: string; name: string; blocked: boolean };
  role: StaffRole | null;
  actor: StaffAccount | null;
  requests: HelpRequest[];
  myRequests: HelpRequest[];
  publicCases: PublicCase[];
  summary: ReportSummary;
  staff: StaffAccount[];
  audit: AuditEntry[];
  backups: BackupMeta[];
  users: UserRecord[];
  messages: SupportMessage[];
  enabledGovernorates: string[];
  notifications: NotificationItem[];
  unreadCount: number;
  refresh: () => Promise<void>;
  markNotificationsRead: () => Promise<void>;
  submitRequest: (input: SubmitInput, files: File[]) => Promise<ActionResult<{ id: string; uploadErrors: string[] }>>;
  addDocuments: (requestId: string, files: File[]) => Promise<string[]>;
  transition: (id: string, to: RequestStatus, note: string, exemptionReason?: string) => Promise<ActionResult>;
  setArchived: (id: string, archived: boolean) => Promise<ActionResult>;
  addStaff: (input: {
    name: string;
    piUsername: string;
    role: Exclude<StaffRole, "founder">;
    permissions?: Partial<StaffPermissions>;
  }) => Promise<ActionResult>;
  updateStaff: (
    id: string,
    patch: { role?: Exclude<StaffRole, "founder">; active?: boolean; permissions?: Partial<StaffPermissions> },
  ) => Promise<ActionResult>;
  deleteStaff: (id: string) => Promise<ActionResult>;
  setUserBlocked: (uid: string, blocked: boolean) => Promise<ActionResult>;
  setGovernorates: (governorates: string[]) => Promise<ActionResult>;
  createBackup: () => Promise<ActionResult>;
  restoreBackup: (id: string) => Promise<ActionResult>;
  sendMessage: (subject: string, message: string) => Promise<ActionResult>;
  handleMessage: (id: string, handled: boolean) => Promise<ActionResult>;
  logExport: (action: string, target?: string) => Promise<ActionResult>;
}

const PlatformContext = createContext<PlatformContextValue | null>(null);

async function fetchState(): Promise<ServerState> {
  return apiGetState<ServerState>();
}

export function PlatformProvider({ children }: { children: ReactNode }) {
  const { user } = usePiAuth();
  const { data, error, mutate, isLoading } = useSWR<ServerState, ApiError>(
    user ? ["platform-state", user.uid] : null,
    fetchState,
    { refreshInterval: 20_000, revalidateOnFocus: true, shouldRetryOnError: true, errorRetryInterval: 8_000 },
  );

  const refresh = useCallback(async () => {
    await mutate();
  }, [mutate]);

  const run = useCallback(
    async <T,>(promise: Promise<ActionResult<T>>) => {
      const result = await promise;
      if (result.ok) await mutate();
      return result;
    },
    [mutate],
  );

  const requests = useMemo(() => data?.requests ?? [], [data]);
  const myRequests = useMemo(
    () => requests.filter((r) => r.ownerUid === data?.me.uid),
    [requests, data],
  );

  const notifications = useMemo<NotificationItem[]>(() => {
    const seenAt = data?.me.seenAt ?? "";
    const items: NotificationItem[] = [];
    myRequests.forEach((req) => {
      req.history.slice(1).forEach((entry, index) => {
        items.push({
          id: `${req.id}-${index}`,
          requestId: req.id,
          requestTitle: req.title,
          status: entry.status,
          text: entry.note ? entry.note : STATUS_META[entry.status].description,
          at: entry.at,
          unread: entry.at > seenAt,
        });
      });
    });
    return items.sort((a, b) => b.at.localeCompare(a.at));
  }, [myRequests, data]);

  const connection: ConnectionStatus = !user
    ? "no-identity"
    : data
      ? "ok"
      : isLoading
        ? "loading"
        : error?.code === "unconfigured"
          ? "unconfigured"
          : error?.code === "no-token"
            ? "no-identity"
            : error
              ? "error"
              : "loading";

  const connectionMessage =
    connection === "unconfigured"
      ? "القاعدة المركزية لم تُفعَّل بعد. لن تُحفظ الطلبات ولا تتزامن بين الأجهزة قبل تفعيلها."
      : connection === "no-identity"
        ? "تعذّر التحقق من هويتك عبر Pi. افتح التطبيق من Pi Browser وسجّل الدخول."
        : connection === "error"
          ? (error?.message ?? "تعذّر الاتصال بالخادم. سنعيد المحاولة تلقائياً.")
          : "";
 const value = useMemo<PlatformContextValue>(
    () => ({
      ready: connection === "ok",
      connection,
      connectionMessage,
      founderConfigured: data?.founderConfigured ?? false,
      me: {
        uid: data?.me.uid ?? user?.uid ?? "",
        name: data?.me.username ?? user?.username ?? "ضيفنا الكريم",
        blocked: data?.me.blocked ?? false,
      },
      role: data?.role ?? null,
      actor: data?.actor ?? null,
      requests,
      myRequests,
      publicCases: data?.publicCases ?? [],
      summary: data?.summary ?? EMPTY_SUMMARY,
      staff: data?.staff ?? [],
      audit: data?.audit ?? [],
      backups: data?.backups ?? [],
      users: data?.users ?? [],
      messages: data?.messages ?? [],
      enabledGovernorates: data?.enabledGovernorates ?? ["الشرقية"],
      notifications,
      unreadCount: notifications.filter((n) => n.unread).length,
      refresh,
      markNotificationsRead: async () => {
        await run(apiAction("markSeen"));
      },
      submitRequest: async (input, files) => {
        const result = await apiAction<{ id: string }>("submit", {
          ...input,
          expectedDocuments: files.length,
        });
        if (!result.ok) return result;
        const uploadErrors = await addDocumentsTo(result.id, files);
        await mutate();
        return { ok: true, id: result.id, uploadErrors };
      },
      addDocuments: async (requestId, files) => {
        const errors = await addDocumentsTo(requestId, files);
        await mutate();
        return errors;
      },
      transition: (id, to, note, exemptionReason) =>
        run(apiAction("transition", { id, to, note, exemptionReason })),
      setArchived: (id, archived) => run(apiAction("setArchived", { id, archived })),
      addStaff: (input) => run(apiAction("addStaff", input)),
      updateStaff: (id, patch) => run(apiAction("updateStaff", { id, ...patch })),
      deleteStaff: (id) => run(apiAction("deleteStaff", { id })),
      setUserBlocked: (uid, blocked) => run(apiAction("setUserBlocked", { uid, blocked })),
      setGovernorates: (governorates) => run(apiAction("setGovernorates", { governorates })),
      createBackup: () => run(apiAction("createBackup")),
      restoreBackup: (id) => run(apiAction("restoreBackup", { id, confirm: true })),
      sendMessage: (subject, message) => apiAction("contact", { subject, message }),
      handleMessage: (id, handled) => run(apiAction("handleMessage", { id, handled })),
      logExport: (action, target) => apiAction("logExport", { action, target }),
    }),
    [connection, connectionMessage, data, user, requests, myRequests, notifications, refresh, run, mutate],
  );

  return <PlatformContext.Provider value={value}>{children}</PlatformContext.Provider>;
}

async function addDocumentsTo(requestId: string, files: File[]): Promise<string[]> {
  const errors: string[] = [];
  for (const file of files) {
    const result = await uploadDocument(requestId, file);
    if (!result.ok) errors.push(`«${file.name}»: ${result.error}`);
  }
  return errors;
}

export function usePlatform() {
  const ctx = useContext(PlatformContext);
  if (!ctx) throw new Error("usePlatform must be used within PlatformProvider");
  return ctx;
}
