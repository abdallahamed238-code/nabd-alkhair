"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Trash2, UserPlus } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { usePlatform } from "@/contexts/platform-context";
import { ROLE_META } from "@/lib/platform-config";
import type { StaffAccount, StaffPermissions, StaffRole } from "@/lib/types";

const PERMISSION_LABELS: Record<keyof StaffPermissions, string> = {
  viewDocuments: "عرض المستندات",
  changeStatus: "تغيير حالة الطلبات",
  exportReports: "تصدير التقارير",
};

type CreatableRole = Exclude<StaffRole, "founder">;
const CREATABLE_ROLES: CreatableRole[] = ["deputy_founder", "intake", "verification", "oversight"];

export function StaffManager() {
  const { staff, addStaff, updateStaff, deleteStaff } = usePlatform();
  const [name, setName] = useState("");
  const [handle, setHandle] = useState("");
  const [role, setRole] = useState<CreatableRole>("intake");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [toDelete, setToDelete] = useState<StaffAccount | null>(null);

  async function handleAdd(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    const result = await addStaff({ name, piUsername: handle, role });
    setBusy(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setError("");
    setName("");
    setHandle("");
    toast.success("تم إنشاء حساب المشرف");
  }

  async function patch(id: string, change: Parameters<typeof updateStaff>[1]) {
    const result = await updateStaff(id, change);
    if (!result.ok) toast.error(result.error);
  }

  async function confirmDelete() {
    if (!toDelete) return;
    const result = await deleteStaff(toDelete.id);
    setToDelete(null);
    if (result.ok) toast.success("تم حذف الحساب وبقي سجل إجراءاته محفوظاً");
    else toast.error(result.error);
  }

const roleOrder: Record<StaffRole, number> = {
    founder: 0,
    deputy_founder: 1,
    intake: 2,
    verification: 3,
    oversight: 4,
  };

  const founderCard: StaffAccount = {
    id: "founder-card",
    name: "Mohamed Fathy",
    piUsername: "mmmm5656",
    role: "founder",
    active: true,
    permissions: { viewDocuments: true, changeStatus: true, exportReports: true },
  };

  const withoutFounder = staff.filter((s) => !s.deletedAt && s.role !== "founder");
  const visible = [founderCard, ...withoutFounder].sort(
    (a, b) => roleOrder[a.role] - roleOrder[b.role],
  );
  const deleted = staff.filter((s) => s.deletedAt);

  return (
    <div className="flex flex-col gap-5">
      <form onSubmit={handleAdd} className="flex flex-col gap-4 rounded-xl border bg-card p-5" noValidate>
        <h3 className="flex items-center gap-2 font-bold">
          <UserPlus className="size-4 text-primary" aria-hidden="true" />
          إنشاء حساب مشرف
        </h3>
        <p className="text-xs leading-relaxed text-muted-foreground">
          يرتبط الحساب باسم مستخدم Pi، ويدخل المشرف بهويته على Pi دون كلمة مرور منفصلة. المشرفون متطوعون
          ولا صلاحية صرف لأحد منهم.
        </p>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="flex flex-col gap-2">
            <Label htmlFor="staff-name">الاسم</Label>
            <Input id="staff-name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="staff-handle">اسم مستخدم Pi</Label>
            <Input
              id="staff-handle"
              dir="ltr"
              autoCapitalize="none"
              autoCorrect="off"
              value={handle}
              onChange={(e) => setHandle(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="staff-role">الاختصاص</Label>
            <Select dir="rtl" value={role} onValueChange={(v) => setRole(v as CreatableRole)}>
              <SelectTrigger id="staff-role" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CREATABLE_ROLES.map((r) => (
                  <SelectItem key={r} value={r}>
                    {ROLE_META[r].label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <Button type="submit" className="w-fit" disabled={busy}>
          {busy && <Spinner />}
          إنشاء الحساب
        </Button>
      </form>

      <ul className="flex flex-col gap-3">
        {visible.map((account) => {
          const isFounder = account.role === "founder";
          return (
            <li key={account.id} className="flex flex-col gap-4 rounded-xl border bg-card p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 flex-col gap-1">
                  <p className="font-bold">{account.name}</p>
                  <p className="text-xs text-muted-foreground" dir="ltr">
                    @{account.piUsername}
                  </p>
                  <Badge variant="secondary" className="w-fit">
                    {ROLE_META[account.role].label}
                  </Badge>
                </div>
                {isFounder ? (
                  <Badge>مالك المنصة</Badge>
                ) : (
                  <div className="flex items-center gap-2">
                    <Label htmlFor={`active-${account.id}`} className="text-sm">
                      {account.active ? "نشط" : "موقوف"}
                    </Label>
                    <Switch
                      id={`active-${account.id}`}
                      checked={account.active}
                      onCheckedChange={(active) => patch(account.id, { active })}
                    />
                  </div>
                )}
              </div>

              {!isFounder && (
                <fieldset className="flex flex-col gap-3 border-t pt-3">
                  <legend className="sr-only">صلاحيات {account.name}</legend>
                  <div className="flex items-center justify-between gap-3">
                    <Label htmlFor={`role-${account.id}`} className="text-sm font-normal">
                      الاختصاص
                    </Label>
                    <Select
                      dir="rtl"
                      value={account.role}
                      onValueChange={(v) => patch(account.id, { role: v as CreatableRole })}
                    >
                      <SelectTrigger id={`role-${account.id}`} className="w-48">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {CREATABLE_ROLES.map((r) => (
                          <SelectItem key={r} value={r}>
                            {ROLE_META[r].label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  {(Object.keys(PERMISSION_LABELS) as (keyof StaffPermissions)[]).map((key) => (
                    <div key={key} className="flex items-center justify-between gap-3">
                      <Label htmlFor={`${key}-${account.id}`} className="text-sm font-normal">
                        {PERMISSION_LABELS[key]}
                      </Label>
                      <Switch
                        id={`${key}-${account.id}`}
                        checked={account.permissions[key]}
                        onCheckedChange={(value) => patch(account.id, { permissions: { [key]: value } })}
                      />
                    </div>
                  ))}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="w-fit text-destructive"
                    onClick={() => setToDelete(account)}
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                    حذف الحساب
                  </Button>
                </fieldset>
              )}
            </li>
          );
        })}
      </ul>

      {deleted.length > 0 && (
        <div className="flex flex-col gap-2 rounded-xl border bg-muted/40 p-4">
          <p className="text-sm font-medium">حسابات محذوفة (سجل إجراءاتها محفوظ)</p>
          <ul className="flex flex-col gap-1 text-xs text-muted-foreground">
            {deleted.map((d) => (
              <li key={d.id}>
                {d.name} (@{d.piUsername})
              </li>
            ))}
          </ul>
        </div>
      )}

      <AlertDialog open={toDelete !== null} onOpenChange={(o) => !o && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader className="text-start">
            <AlertDialogTitle>حذف حساب {toDelete?.name}؟</AlertDialogTitle>
            <AlertDialogDescription>
              سيفقد صلاحية المشرف فوراً، ويبقى كل ما نفّذه مسجلاً في سجل الإجراءات.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>إلغاء</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete}>حذف الحساب</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}