"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { FormModal, FormField, Input, TextareaField, SubmitBar } from "@/components/ui";
import { useApproveApproval } from "@/hooks/api";
import type { ApprovalRequest } from "@/lib/api/endpoints/approvals";

const schema = z.object({
  reviewerId: z.string().min(1, "Reviewer ID is required"),
  decisionReason: z.string().max(500).optional().or(z.literal("")),
});

type FormData = z.infer<typeof schema>;

export interface ApproveRequestFormProps {
  open: boolean;
  onClose: () => void;
  approval: ApprovalRequest | null;
}

export function ApproveRequestForm({ open, onClose, approval }: ApproveRequestFormProps) {
  const approve = useApproveApproval();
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
      await approve.mutateAsync({
        id: approval.id,
        body: {
          reviewerId: data.reviewerId,
          decisionReason: data.decisionReason || undefined,
        },
      });
      toast.success("Request approved");
      reset();
      onClose();
    } catch (e) {
      const message = e instanceof Error ? e.message : "Failed to approve";
      toast.error(message);
    }
  };

  if (!approval) return null;

  return (
    <FormModal
      open={open}
      onClose={onClose}
      title="Approve request"
      description={`Approval ID: ${approval.id.slice(0, 8)}… · Transaction: ${approval.transactionId.slice(0, 8)}…`}
      width="md"
    >
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="space-y-4">
          <FormField label="Reviewer ID" error={errors.reviewerId?.message} htmlFor="approve-reviewerId">
            <Input
              id="approve-reviewerId"
              placeholder="e.g. user_123"
              error={!!errors.reviewerId}
              {...register("reviewerId")}
            />
          </FormField>
          <FormField label="Decision reason (optional)" error={errors.decisionReason?.message} htmlFor="approve-reason">
            <TextareaField
              id="approve-reason"
              placeholder="Optional note"
              error={!!errors.decisionReason}
              {...register("decisionReason")}
            />
          </FormField>
        </div>
        <SubmitBar
          isLoading={approve.isPending}
          submitLabel="Approve"
          onCancel={onClose}
          error={approve.error instanceof Error ? approve.error.message : undefined}
        />
      </form>
    </FormModal>
  );
}
