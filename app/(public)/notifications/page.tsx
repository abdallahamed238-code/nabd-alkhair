import { NotificationsList } from "@/components/requests/notifications-list";
import { PageHeader } from "@/components/platform/page-header";

export default function NotificationsPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader
        title="الإشعارات"
        description="نخبرك هنا عند كل تغيير في حالة طلبك."
      />
      <NotificationsList />
    </div>
  );
}
