import { Badge } from "@/components/ui/badge";
import { STATUS_META } from "@/lib/platform-config";
import type { RequestStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

export function StatusBadge({
  status,
  className,
}: {
  status: RequestStatus;
  className?: string;
}) {
  return (
    <Badge variant="outline" className={cn("font-medium", STATUS_META[status].className, className)}>
      {STATUS_META[status].label}
    </Badge>
  );
}
