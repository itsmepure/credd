import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";

export interface DashboardShellProps {
  children: React.ReactNode;
}

export function DashboardShell({ children }: DashboardShellProps) {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="lg:pl-sidebar">
        <Topbar />
        <main className="min-h-[calc(100vh-theme(spacing.topbar))] p-4 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
