
import { AppLayout } from "@/components/app-layout";
import { UserProfile } from "@/components/user-profile";

export default function ProfilePage() {
  return (
    <AppLayout>
      <div className="p-4 sm:p-6 md:p-8">
        <header className="mb-8">
          <h1 className="text-4xl font-black tracking-tight">Profile</h1>
          <p className="text-muted-foreground mt-2">
            View and update your profile information.
          </p>
        </header>
        <UserProfile />
      </div>
    </AppLayout>
  );
}
