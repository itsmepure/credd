"use client";

import { toast } from "sonner";
import { ConfirmDialog } from "@/components/ui";
import { useToggleCardSpending } from "@/hooks/api";
import type { Card } from "@/lib/api/endpoints/cards";

export interface ToggleCardSpendingDialogProps {
  open: boolean;
  onClose: () => void;
  card: Card | null;
}

export function ToggleCardSpendingDialog({ open, onClose, card }: ToggleCardSpendingDialogProps) {
  const toggle = useToggleCardSpending();

  const handleConfirm = async () => {
    if (!card) return;
    const next = !card.spendingEnabled;
    try {
      await toggle.mutateAsync({ id: card.id, body: { spendingEnabled: next } });
      toast.success(next ? "Card spending enabled" : "Card spending disabled");
      onClose();
    } catch (e) {
      const message = e instanceof Error ? e.message : "Failed to update spending";
      toast.error(message);
    }
  };

  if (!card) return null;

  const next = !card.spendingEnabled;
  return (
    <ConfirmDialog
      open={open}
      onClose={onClose}
      onConfirm={handleConfirm}
      title={next ? "Enable card spending?" : "Disable card spending?"}
      description={next ? "This card will be able to authorize transactions." : "This card will no longer authorize new transactions. Existing authorizations are unaffected."}
      body={
        <div className="rounded-lg border border-border bg-surface-2/50 px-3 py-2 font-mono text-xs text-text-secondary">
          {card.cardRef ?? card.id} · Last 4: {card.last4 ?? "—"} · {card.spendingEnabled ? "Spending on" : "Spending off"}
        </div>
      }
      confirmLabel={next ? "Enable" : "Disable"}
      variant={next ? "primary" : "danger"}
      isLoading={toggle.isPending}
    />
  );
}
