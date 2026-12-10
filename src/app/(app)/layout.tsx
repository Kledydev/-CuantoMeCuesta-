import { redirect } from "next/navigation";
import { getAccount } from "@/features/auth/queries";
import { AppShell } from "@/components/layout/AppShell";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const account = await getAccount();
  if (!account) redirect("/login");

  return <AppShell>{children}</AppShell>;
}
