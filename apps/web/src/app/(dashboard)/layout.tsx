import { DashboardShell } from "@/components/layout";
import { CommandPaletteProvider } from "@/components/providers/command-palette-provider";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <CommandPaletteProvider>
      <DashboardShell>{children}</DashboardShell>
    </CommandPaletteProvider>
  );
}
