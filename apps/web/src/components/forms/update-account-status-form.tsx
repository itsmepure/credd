"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { FormModal, FormField, SelectField, SubmitBar } from "@/components/ui";
import { useUpdateAccountStatus } from "@/hooks/api";
import type { Account, AccountStatus } from "@/lib/api/endpoints/accounts";

const schema = z.object({
  status: z.enum(["active", "frozen", "closed"]),
});

type FormData = z.infer<typeof schema>;

const STATUS_OPTIONS: { value: AccountStatus; label: string }[] = [
  { value: "active", label: "Active" },
  { value: "frozen", label: "Frozen" },
  { value: "closed", label: "Closed" },
];

export interface UpdateAccountStatusFormProps {
  open: boolean;
  onClose: () => void;
  account: Account | null;
}

export function UpdateAccountStatusForm({ open, onClose, account }: UpdateAccountStatusFormProps) {
  const updateStatus = useUpdateAccountStatus();
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    values: account ? { status: account.status } : undefined,
  });

  const onSubmit = async (data: FormData) => {
    if (!account) return;
    try {
      await updateStatus.mutateAsync({ id: account.id, body: { status: data.status } });
      toast.success("Account status updated");
      reset();
      onClose();
    } catch (e) {
      const message = e instanceof Error ? e.message : "Failed to update status";
      toast.error(message);
    }
  };

  if (!account) return null;

  return (
    <FormModal
      open={open}
      onClose={onClose}
      title="Update account status"
      description={`Account: ${account.name}`}
      width="sm"
    >
      <form onSubmit={handleSubmit(onSubmit)}>
        <FormField label="New status" error={errors.status?.message} htmlFor="account-status">
          <SelectField
            id="account-status"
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
