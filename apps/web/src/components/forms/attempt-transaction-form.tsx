"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { FormDrawer, FormField, Input, SelectField, SubmitBar } from "@/components/ui";
import { useAttemptTransaction, useAgents, useAccounts, useCards } from "@/hooks/api";
import { formatMinorToCurrency } from "@/lib/formatters";

const schema = z.object({
  agentId: z.string().min(1, "Select an agent"),
  accountId: z.string().min(1, "Select an account"),
  cardId: z.string().optional().or(z.literal("")),
  merchantId: z.string().optional().or(z.literal("")),
  amountMinor: z.coerce.number().int().min(1, "Amount must be positive"),
  currency: z.string().length(3).transform((s) => s.toUpperCase()),
  direction: z.enum(["DEBIT", "CREDIT"]),
});

type FormData = z.infer<typeof schema>;

const CURRENCY_OPTIONS = [
  { value: "USD", label: "USD" },
  { value: "EUR", label: "EUR" },
  { value: "GBP", label: "GBP" },
];

const DIRECTION_OPTIONS = [
  { value: "DEBIT", label: "Debit" },
  { value: "CREDIT", label: "Credit" },
];

export interface AttemptTransactionFormProps {
  open: boolean;
  onClose: () => void;
}

export function AttemptTransactionForm({ open, onClose }: AttemptTransactionFormProps) {
  const attemptTx = useAttemptTransaction();
  const { data: agents = [] } = useAgents();
  const { data: accounts = [] } = useAccounts();
  const { data: cards = [] } = useCards();

  const {
    register,
    watch,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      agentId: "",
      accountId: "",
      cardId: "",
      merchantId: "",
      amountMinor: 0,
      currency: "USD",
      direction: "DEBIT",
    },
  });

  const agentId = watch("agentId");
  const accountId = watch("accountId");
  const accountOptions = agentId
    ? accounts.filter((a) => a.agentId === agentId).map((a) => ({ value: a.id, label: a.name }))
    : [];
  const cardOptions = accountId
    ? cards.filter((c) => c.accountId === accountId).map((c) => ({ value: c.id, label: c.cardRef ?? `•••• ${c.last4 ?? "----"}` }))
    : [];

  const onSubmit = async (data: FormData) => {
    try {
      const result = await attemptTx.mutateAsync({
        agentId: data.agentId,
        accountId: data.accountId,
        cardId: data.cardId || undefined,
        merchantId: data.merchantId || undefined,
        amountMinor: data.amountMinor,
        currency: data.currency,
        direction: data.direction,
      });
      const tx = result.transaction;
      toast.success(`Transaction ${tx.decision}`, {
        description: `Amount: ${formatMinorToCurrency(tx.amountMinor, tx.currency)} · Status: ${tx.status}`,
      });
      reset();
      onClose();
    } catch (e) {
      const message = e instanceof Error ? e.message : "Transaction attempt failed";
      toast.error(message);
    }
  };

  return (
    <FormDrawer
      open={open}
      onClose={onClose}
      title="Attempt transaction"
      description="Submit a transaction for policy evaluation and processing."
    >
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="space-y-4">
          <FormField label="Agent" error={errors.agentId?.message} htmlFor="tx-agent">
            <SelectField
              id="tx-agent"
              options={agents.map((a) => ({ value: a.id, label: a.name }))}
              placeholder="Select agent"
              error={!!errors.agentId}
              {...register("agentId")}
            />
          </FormField>
          <FormField label="Account" error={errors.accountId?.message} htmlFor="tx-account">
            <SelectField
              id="tx-account"
              options={accountOptions}
              placeholder={agentId ? "Select account" : "Select agent first"}
              error={!!errors.accountId}
              disabled={!agentId}
              {...register("accountId")}
            />
          </FormField>
          <FormField label="Card (optional)" error={errors.cardId?.message} htmlFor="tx-card">
            <SelectField
              id="tx-card"
              options={cardOptions}
              placeholder={accountId ? "Select card (optional)" : "Select account first"}
              disabled={!accountId}
              {...register("cardId")}
            />
          </FormField>
          <FormField label="Direction" error={errors.direction?.message} htmlFor="tx-direction">
            <SelectField
              id="tx-direction"
              options={DIRECTION_OPTIONS}
              error={!!errors.direction}
              {...register("direction")}
            />
          </FormField>
          <FormField label="Amount (minor units)" hint="e.g. 1000 = $10.00" error={errors.amountMinor?.message}>
            <Input
              type="number"
              min={1}
              error={!!errors.amountMinor}
              {...register("amountMinor")}
            />
          </FormField>
          <FormField label="Currency" error={errors.currency?.message}>
            <SelectField
              options={CURRENCY_OPTIONS}
              error={!!errors.currency}
              {...register("currency")}
            />
          </FormField>
          <FormField label="Merchant ID (optional)" error={errors.merchantId?.message}>
            <Input placeholder="UUID" error={!!errors.merchantId} {...register("merchantId")} />
          </FormField>
        </div>
        <SubmitBar
          isLoading={attemptTx.isPending}
          submitLabel="Attempt transaction"
          onCancel={onClose}
          error={attemptTx.error instanceof Error ? attemptTx.error.message : undefined}
        />
      </form>
    </FormDrawer>
  );
}
