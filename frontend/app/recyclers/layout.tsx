import { AppShell } from "@/components/layout/AppShell";

export default function RecyclersLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AppShell>{children}</AppShell>;
}
