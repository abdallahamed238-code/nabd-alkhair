export type RequestStatus =
  | "new"
  | "under_review"
  | "needs_docs"
  | "verification"
  | "approved"
  | "rejected";

export type CategoryId =
  | "medical"
  | "food"
  | "housing"
  | "education"
  | "livelihood"
  | "emergency"
  | "orphans"
  | "elderly"
  | "widows"
  | "disability"
  | "neediest"
  | "hajj_umrah"
  | "bride"
  | "debts"
  | "clothing"
  | "water"
  | "other";

export type ApplicantType = "self" | "representative" | "organization";

export type StaffRole = "founder" | "deputy_founder" | "intake" | "verification" | "oversight";

export interface DocumentMeta {
  id: string;
  name: string;
  size: number;
  mime: string;
}

export interface HistoryEntry {
  status: RequestStatus;
  at: string;
  by: string;
  note?: string;
}

export interface HelpRequest {
  id: string;
  ownerUid: string;
  ownerName: string;
  title: string;
  category: CategoryId;
  otherCategory?: string;
  governorate: string;
  summary: string;
  details: string;
  consentPublic: boolean;
  documents: DocumentMeta[];
  exemptionReason?: string;
  exemptionBy?: string;
  applicantType?: ApplicantType;
  representativeName?: string;
  relationOrAuthority?: string;
  hasPiAccount?: boolean;
  status: RequestStatus;
  createdAt: string;
  updatedAt: string;
  history: HistoryEntry[];
  archived?: boolean;
}

export interface PublicCase {
  id: string;
  title: string;
  category: CategoryId;
  otherCategory?: string;
  governorate: string;
  summary: string;
  approvedAt: string;
}

export interface AuditEntry {
  id: string;
  at: string;
  actor: string;
  role: string;
  action: string;
  target?: string;
}

export interface StaffPermissions {
  viewDocuments: boolean;
  changeStatus: boolean;
  exportReports: boolean;
}

export interface StaffAccount {
  id: string;
  name: string;
  piUsername: string;
  role: StaffRole;
  active: boolean;
  permissions: StaffPermissions;
  createdAt?: string;
  deletedAt?: string;
}

export interface BackupMeta {
  id: string;
  at: string;
  by: string;
  requestCount: number;
  documentCount: number;
}

export interface UserRecord {
  uid: string;
  username: string;
  firstSeen: string;
  lastSeen: string;
  blocked: boolean;
  requestCount: number;
}

export interface SupportMessage {
  id: string;
  username: string;
  subject: string;
  message: string;
  at: string;
  handled: boolean;
}

export interface ReportSummary {
  total: number;
  open: number;
  approved: number;
  rejected: number;
  published: number;
  byStatus: { status: string; label: string; count: number }[];
  byCategory: { category: string; count: number }[];
  byGovernorate: { governorate: string; count: number }[];
}