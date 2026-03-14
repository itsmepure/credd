"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { FormDrawer, FormField, Input, SelectField, SubmitBar } from "@/components/ui";
import { useCreateCard, useAgents, useAccounts } from "@/hooks/api";

const schema = z.object({
  agentId: z.string().min(1, "Select an agent"),
  accountId: z.string().min(1, "Select an account"),
  last4: z.string().length(4, "Must be exactly 4 digits").regex(/^\d{4}$/, "Must be 4 digits"),
  brand: z.string().max(32).optional().or(z.literal("")),
  network: z.string().max(32).optional().or(z.literal("")),
  cardRef: z.string().max(64).optional().or(z.literal("")),
});

type FormData = z.infer<typeof schema>;

export interface CreateCardFormProps {
  open: boolean;
  onClose: () => void;
}

export function CreateCardForm({ open, onClose }: CreateCardFormProps) {
  const createCard = useCreateCard();
  const { data: agents = [] } = useAgents();
  const { data: accounts = [] } = useAccounts();
  const {
    register,
    watch,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { agentId: "", accountId: "", last4: "", brand: "", network: "", cardRef: "" },
  });

  const agentId = watch("agentId");
  const accountOptions = agentId
    ? accounts.filter((a) => a.agentId === agentId).map((a) => ({ value: a.id, label: a.name }))
    : [];

  if (agentId && accountOptions.length === 0) {
    const currentAccountId = watch("accountId");
    if (currentAccountId) setValue("accountId", "");
  }

  const onSubmit = async (data: FormData) => {
    try {
      await createCard.mutateAsync({
        agentId: data.agentId,
        accountId: data.accountId,
        last4: data.last4,
        brand: data.brand || undefined,
        network: data.network || undefined,
        cardRef: data.cardRef || undefined,
      });
      toast.success("Card created");
      reset();
      onClose();
    } catch (e) {
      const message = e instanceof Error ? e.message : "Failed to create card";
      toast.error(message);
    }
  };

  return (
    <FormDrawer
      open={open}
      onClose={onClose}
      title="Create Card"
      description="Add a virtual card to an account."
    >
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="space-y-4">
          <FormField label="Agent" error={errors.agentId?.message} htmlFor="card-agent">
            <SelectField
              id="card-agent"
              options={agents.map((a) => ({ value: a.id, label: a.name }))}
              placeholder="Select agent"
              error={!!errors.agentId}
              {...register("agentId")}
            />
          </FormField>
          <FormField label="Account" error={errors.accountId?.message} htmlFor="card-account">
            <SelectField
              id="card-account"
              options={accountOptions}
              placeholder={agentId ? "Select account" : "Select an agent first"}
              error={!!errors.accountId}
              disabled={!agentId}
              {...register("accountId")}
            />
          </FormField>
          <FormField label="Last 4 digits" hint="Exactly 4 digits" error={errors.last4?.message} htmlFor="card-last4">
            <Input
              id="card-last4"
              placeholder="1234"
              maxLength={4}
              error={!!errors.last4}
              {...register("last4")}
            />
          </FormField>
          <FormField label="Brand (optional)" error={errors.brand?.message} htmlFor="card-brand">
            <Input
              id="card-brand"
              placeholder="e.g. Visa"
              error={!!errors.brand}
              {...register("brand")}
            />
          </FormField>
          <FormField label="Network (optional)" error={errors.network?.message} htmlFor="card-network">
            <Input
              id="card-network"
              placeholder="e.g. Credit"
              error={!!errors.network}
              {...register("network")}
            />
          </FormField>
          <FormField label="Card ref (optional)" error={errors.cardRef?.message} htmlFor="card-ref">
            <Input
              id="card-ref"
              placeholder="External reference"
              error={!!errors.cardRef}
              {...register("cardRef")}
            />
          </FormField>
        </div>
        <SubmitBar
          isLoading={createCard.isPending}
          submitLabel="Create Card"
          onCancel={onClose}
          error={createCard.error instanceof Error ? createCard.error.message : undefined}
        />
      </form>
    </FormDrawer>
  );
}
