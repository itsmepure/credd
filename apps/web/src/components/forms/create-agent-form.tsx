"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { FormModal, FormField, Input, SelectField, SubmitBar } from "@/components/ui";
import { useCreateAgent } from "@/hooks/api";
import type { AgentStatus } from "@/lib/api/endpoints/agents";

const schema = z.object({
  name: z.string().min(1, "Name is required").max(255),
  status: z.enum(["active", "inactive", "suspended", "pending"]).optional(),
});

type FormData = z.infer<typeof schema>;

const STATUS_OPTIONS: { value: AgentStatus; label: string }[] = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
  { value: "suspended", label: "Suspended" },
  { value: "pending", label: "Pending" },
];

export interface CreateAgentFormProps {
  open: boolean;
  onClose: () => void;
}

export function CreateAgentForm({ open, onClose }: CreateAgentFormProps) {
  const createAgent = useCreateAgent();
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", status: "pending" },
  });

  const onSubmit = async (data: FormData) => {
    try {
      await createAgent.mutateAsync({
        name: data.name,
        status: data.status,
      });
      toast.success("Agent created");
      reset();
      onClose();
    } catch (e) {
      const message = e instanceof Error ? e.message : "Failed to create agent";
      toast.error(message);
    }
  };

  return (
    <FormModal
      open={open}
      onClose={onClose}
      title="Create Agent"
      description="Register a new AI agent in the system."
      width="md"
    >
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="space-y-4">
          <FormField label="Name" error={errors.name?.message} htmlFor="agent-name">
            <Input
              id="agent-name"
              placeholder="e.g. Treasury Agent"
              error={!!errors.name}
              {...register("name")}
            />
          </FormField>
          <FormField label="Status" error={errors.status?.message} htmlFor="agent-status">
            <SelectField
              id="agent-status"
              options={STATUS_OPTIONS}
              error={!!errors.status}
              {...register("status")}
            />
          </FormField>
        </div>
        <SubmitBar
          isLoading={createAgent.isPending}
          submitLabel="Create Agent"
          onCancel={onClose}
          error={createAgent.error instanceof Error ? createAgent.error.message : undefined}
        />
      </form>
    </FormModal>
  );
}
