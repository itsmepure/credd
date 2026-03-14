"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { FormModal, FormField, Input, TextareaField, SubmitBar } from "@/components/ui";
import { useDeclineApproval } from "@/hooks/api";
import type { ApprovalRequest } from "@/lib/api/endpoints/approvals";

const schema = z.object({
  reviewerId: z.string().min(1, "Reviewer ID is required"),
  decisionReason: z.string().min(1, "Decision reason is required").max(500),
});

type FormData = z.infer<typeof schema>;

export interface DeclineRequestFormProps {
  open: boolean;
  onClose: () => void;
  approval: ApprovalRequest | null;
}

export function DeclineRequestForm({ open, onClose, approval }: DeclineRequestFormProps) {
  const decline = useDeclineApproval();
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { reviewerId: "", decisionReason: "" },
  });

  const onSubmit = async (data: FormData) => {
    if (!approval) return;
    try {
      await decline.mutateAsync({
        id: approval.id,
        body: {
          reviewerId: data.reviewerId,
          decisionReason: data.decisionReason,
        },
      });
      toast.success("Request declined");
      reset();
      onClose();
    } catch (e) {
      const message = e instanceof Error ? e.message : "Failed to decline";
      toast.error(message);
    }
  };

  if (!approval) return null;

  return (
    <FormModal
      open={open}
      onClose={onClose}
      title="Decline request"
      description={`Approval ID: ${approval.id.slice(0, 8)}… · Transaction: ${approval.transactionId.slice(0, 8)}…`}
      width="md"
    >
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="space-y-4">
          <FormField label="Reviewer ID" error={errors.reviewerId?.message} htmlFor="decline-reviewerId">
            <Input
              id="decline-reviewerId"
              placeholder="e.g. user_123"
              error={!!errors.reviewerId}
              {...register("reviewerId")}
            />
          </FormField>
          <FormField label="Decision reason" error={errors.decisionReason?.message} htmlFor="decline-reason">
            <TextareaField
              id="decline-reason"
              placeholder="Required: reason for declining"
              error={!!errors.decisionReason}
              {...register("decisionReason")}
            />
          </FormField>
        </div>
        <SubmitBar
          isLoading={decline.isPending}
          submitLabel="Decline"
          onCancel={onClose}
          error={decline.error instanceof Error ? decline.error.message : undefined}
        />
      </form>
    </FormModal>
  );
}
