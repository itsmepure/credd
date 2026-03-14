"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { FormDrawer, FormField, Input, SelectField, SubmitBar } from "@/components/ui";
import { useCreateAccount, useAgents } from "@/hooks/api";

const schema = z.object({
  name: z.string().min(1, "Name is required").max(255),
  agentId: z.string().min(1, "Select an agent"),
  currency: z.string().length(3, "Use a 3-letter code").transform((s) => s.toUpperCase()),
  accountRef: z.string().max(64).optional().or(z.literal("")),
});

type FormData = z.infer<typeof schema>;

const CURRENCY_OPTIONS = [
  { value: "USD", label: "USD" },
  { value: "EUR", label: "EUR" },
  { value: "GBP", label: "GBP" },
];

export interface CreateAccountFormProps {
  open: boolean;
  onClose: () => void;
}

export function CreateAccountForm({ open, onClose }: CreateAccountFormProps) {
  const createAccount = useCreateAccount();
  const { data: agents = [] } = useAgents();
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", agentId: "", currency: "USD", accountRef: "" },
  });

  const agentOptions = agents.map((a) => ({ value: a.id, label: a.name }));

  const onSubmit = async (data: FormData) => {
    try {
      await createAccount.mutateAsync({
        agentId: data.agentId,
        name: data.name,
        currency: data.currency,
        accountRef: data.accountRef || undefined,
      });
      toast.success("Account created");
      reset();
      onClose();
    } catch (e) {
      const message = e instanceof Error ? e.message : "Failed to create account";
      toast.error(message);
    }
  };

  return (
    <FormDrawer
      open={open}
      onClose={onClose}
      title="Create Account"
      description="Add a new account linked to an agent."
    >
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="space-y-4">
          <FormField label="Agent" error={errors.agentId?.message} htmlFor="account-agent">
            <SelectField
              id="account-agent"
              options={agentOptions}
              placeholder="Select agent"
              error={!!errors.agentId}
              {...register("agentId")}
            />
          </FormField>
          <FormField label="Account name" error={errors.name?.message} htmlFor="account-name">
            <Input
              id="account-name"
              placeholder="e.g. Operating Account"
              error={!!errors.name}
              {...register("name")}
            />
          </FormField>
          <FormField label="Currency" error={errors.currency?.message} htmlFor="account-currency">
            <SelectField
              id="account-currency"
              options={CURRENCY_OPTIONS}
              error={!!errors.currency}
              {...register("currency")}
            />
          </FormField>
          <FormField label="Account ref (optional)" hint="External reference" error={errors.accountRef?.message} htmlFor="account-ref">
            <Input
              id="account-ref"
              placeholder="e.g. acct_001"
              error={!!errors.accountRef}
              {...register("accountRef")}
            />
          </FormField>
        </div>
        <SubmitBar
          isLoading={createAccount.isPending}
          submitLabel="Create Account"
          onCancel={onClose}
          error={createAccount.error instanceof Error ? createAccount.error.message : undefined}
        />
      </form>
    </FormDrawer>
  );
}
