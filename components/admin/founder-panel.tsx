"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArchiveManager } from "@/components/admin/archive-manager";
import { AuditLogView } from "@/components/admin/audit-log-view";
import { BackupManager } from "@/components/admin/backup-manager";
import { FinancePanel } from "@/components/admin/finance-panel";
import { GovernoratesManager } from "@/components/admin/governorates-manager";
import { MessagesInbox } from "@/components/admin/messages-inbox";
import { RequestQueue } from "@/components/admin/request-queue";
import { StaffManager } from "@/components/admin/staff-manager";
import { UsersManager } from "@/components/admin/users-manager";
import { ReportsView } from "@/components/reports/reports-view";
import type { StaffAccount } from "@/lib/types";

const TABS = [
  { value: "requests", label: "الطلبات" },
  { value: "staff", label: "المشرفون" },
  { value: "users", label: "المستخدمون" },
  { value: "governorates", label: "المحافظات" },
  { value: "messages", label: "الدعم" },
  { value: "finance", label: "المالية" },
  { value: "reports", label: "التقارير" },
  { value: "audit", label: "السجل" },
  { value: "archive", label: "الأرشيف" },
  { value: "backup", label: "النسخ" },
];

export function FounderPanel({ actor }: { actor: StaffAccount }) {
  return (
    <Tabs defaultValue="requests" dir="rtl" className="flex flex-col gap-4">
      <div className="-mx-4 overflow-x-auto px-4">
        <TabsList className="w-max">
          {TABS.map((t) => (
            <TabsTrigger key={t.value} value={t.value}>
              {t.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
      <TabsContent value="requests">
        <RequestQueue actor={actor} />
      </TabsContent>
      <TabsContent value="staff">
        <StaffManager />
      </TabsContent>
      <TabsContent value="users">
        <UsersManager />
      </TabsContent>
      <TabsContent value="governorates">
        <GovernoratesManager />
      </TabsContent>
      <TabsContent value="messages">
        <MessagesInbox />
      </TabsContent>
      <TabsContent value="finance">
        <FinancePanel />
      </TabsContent>
      <TabsContent value="reports">
        <ReportsView />
      </TabsContent>
      <TabsContent value="audit">
        <AuditLogView />
      </TabsContent>
      <TabsContent value="archive">
        <ArchiveManager />
      </TabsContent>
      <TabsContent value="backup">
        <BackupManager />
      </TabsContent>
    </Tabs>
  );
}