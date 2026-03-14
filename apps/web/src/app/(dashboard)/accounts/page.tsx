import { Suspense } from "react";
import { AccountsContent } from "./accounts-content";
import { StatCardsSkeleton, TableSkeleton } from "@/components/ui";

export default function AccountsPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6 p-6">
          <StatCardsSkeleton count={4} />
          <TableSkeleton rows={5} cols={9} />
        </div>
      }
    >
      <AccountsContent />
    </Suspense>
  );
}
