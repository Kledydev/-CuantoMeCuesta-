import { redirect } from "next/navigation";
import { getAccount } from "@/features/auth/queries";
import { ProfileForm } from "@/features/profile/ProfileForm";

export default async function ProfilePage() {
  const account = await getAccount();
  if (!account) redirect("/login");

  return <ProfileForm profile={account.profile} email={account.user.email} />;
}
