"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { FormModal, FormField, SelectField, SubmitBar } from "@/components/ui";
import { useUpdateCardStatus } from "@/hooks/api";
import type { Card, CardStatus } from "@/lib/api/endpoints/cards";

const schema = z.object({
  status: z.enum(["active", "frozen", "terminated"]),
});

type FormData = z.infer<typeof schema>;

const STATUS_OPTIONS: { value: CardStatus; label: string }[] = [
  { value: "active", label: "Active" },
  { value: "frozen", label: "Frozen" },
  { value: "terminated", label: "Terminated" },
];

export interface UpdateCardStatusFormProps {
  open: boolean;
  onClose: () => void;
  card: Card | null;
}

export function UpdateCardStatusForm({ open, onClose, card }: UpdateCardStatusFormProps) {
  const updateStatus = useUpdateCardStatus();
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    values: card ? { status: card.status } : undefined,
  });

  const onSubmit = async (data: FormData) => {
    if (!card) return;
    try {
      await updateStatus.mutateAsync({ id: card.id, body: { status: data.status } });
      toast.success("Card status updated");
      reset();
      onClose();
    } catch (e) {
      const message = e instanceof Error ? e.message : "Failed to update status";
      toast.error(message);
    }
  };

  if (!card) return null;

  return (
    <FormModal
      open={open}
      onClose={onClose}
      title="Update card status"
      description={card.cardRef ?? `Card ${card.id.slice(0, 8)}`}
      width="sm"
    >
      <form onSubmit={handleSubmit(onSubmit)}>
        <FormField label="New status" error={errors.status?.message} htmlFor="card-status">
          <SelectField
            id="card-status"
            options={STATUS_OPTIONS}
            error={!!errors.status}
            {...register("status")}
          />
        </FormField>
        <SubmitBar
          isLoading={updateStatus.isPending}
          submitLabel="Update"
          onCancel={onClose}
          error={updateStatus.error instanceof Error ? updateStatus.error.message : undefined}
        />
      </form>
    </FormModal>
  );
}
