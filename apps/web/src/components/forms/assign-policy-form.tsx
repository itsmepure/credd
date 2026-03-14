"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { FormModal, FormField, Input, SelectField, SubmitBar } from "@/components/ui";
import { useCreatePolicyAssignment, usePolicies, useAgents, useAccounts, useCards } from "@/hooks/api";
import type { PolicyTargetType } from "@/lib/api/endpoints/policies";

const schema = z.object({
  policyId: z.string().min(1, "Select a policy"),
  targetType: z.enum(["AGENT", "ACCOUNT", "CARD"]),
  targetId: z.string().min(1, "Select a target"),
  priority: z.coerce.number().int().min(0).max(1000),
});

type FormData = z.infer<typeof schema>;

const TARGET_TYPE_OPTIONS: { value: PolicyTargetType; label: string }[] = [
  { value: "AGENT", label: "Agent" },
  { value: "ACCOUNT", label: "Account" },
  { value: "CARD", label: "Card" },
];

export interface AssignPolicyFormProps {
  open: boolean;
  onClose: () => void;
  preselectedPolicyId?: string;
}

export function AssignPolicyForm({ open, onClose, preselectedPolicyId }: AssignPolicyFormProps) {
  const createAssignment = useCreatePolicyAssignment();
  const { data: policies = [] } = usePolicies();
  const { data: agents = [] } = useAgents();
  const { data: accounts = [] } = useAccounts();
  const { data: cards = [] } = useCards();

  const {
    register,
    watch,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      policyId: preselectedPolicyId ?? "",
      targetType: "AGENT",
      targetId: "",
      priority: 100,
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        policyId: preselectedPolicyId ?? "",
        targetType: "AGENT",
        targetId: "",
        priority: 100,
      });
    }
  }, [open, preselectedPolicyId, reset]);

  const targetType = watch("targetType");
  const targetOptions =
    targetType === "AGENT"
      ? agents.map((a) => ({ value: a.id, label: a.name }))
      : targetType === "ACCOUNT"
        ? accounts.map((a) => ({ value: a.id, label: `${a.name} (${a.currency})` }))
        : cards.map((c) => ({ value: c.id, label: c.cardRef ?? `Card ${c.id.slice(0, 8)}` }));

  if (targetType && targetOptions.length === 0) {
    const current = watch("targetId");
    if (current) setValue("targetId", "");
  }

  const onSubmit = async (data: FormData) => {
    try {
      await createAssignment.mutateAsync({
        policyId: data.policyId,
        targetType: data.targetType as PolicyTargetType,
        targetId: data.targetId,
        priority: data.priority,
      });
      toast.success("Policy assigned");
      reset({ ...data, policyId: preselectedPolicyId ?? "", targetId: "" });
      onClose();
    } catch (e) {
      const message = e instanceof Error ? e.message : "Failed to assign policy";
      toast.error(message);
    }
  };

  const policyOptions = policies.map((p) => ({ value: p.id, label: `${p.name} (${p.type})` }));

  return (
    <FormModal
      open={open}
      onClose={onClose}
      title="Assign Policy"
      description="Link a policy to an agent, account, or card."
      width="md"
    >
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="space-y-4">
          <FormField label="Policy" error={errors.policyId?.message} htmlFor="assign-policy">
            <SelectField
              id="assign-policy"
              options={policyOptions}
              placeholder="Select policy"
              error={!!errors.policyId}
              {...register("policyId")}
            />
          </FormField>
          <FormField label="Target type" error={errors.targetType?.message} htmlFor="assign-targetType">
            <SelectField
              id="assign-targetType"
              options={TARGET_TYPE_OPTIONS}
              error={!!errors.targetType}
              {...register("targetType")}
            />
          </FormField>
          <FormField label="Target" error={errors.targetId?.message} htmlFor="assign-targetId">
            <SelectField
              id="assign-targetId"
              options={targetOptions}
              placeholder={targetOptions.length ? "Select target" : "No options"}
              error={!!errors.targetId}
              disabled={targetOptions.length === 0}
              {...register("targetId")}
            />
          </FormField>
          <FormField label="Priority (0–1000)" hint="Lower = higher priority" error={errors.priority?.message}>
            <Input
              type="number"
              min={0}
              max={1000}
              error={!!errors.priority}
              {...register("priority")}
            />
          </FormField>
        </div>
        <SubmitBar
          isLoading={createAssignment.isPending}
          submitLabel="Assign"
          onCancel={onClose}
          error={createAssignment.error instanceof Error ? createAssignment.error.message : undefined}
        />
      </form>
    </FormModal>
  );
}
