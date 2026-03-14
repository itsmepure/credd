"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { FormDrawer, FormField, FormSection, Input, SelectField, TextareaField, SubmitBar } from "@/components/ui";
import { useCreatePolicy } from "@/hooks/api";
import type { PolicyType } from "@/lib/api/endpoints/policies";

const policyTypes: { value: PolicyType; label: string }[] = [
  { value: "SPEND_LIMIT", label: "Spend limit" },
  { value: "MERCHANT_ALLOWLIST", label: "Merchant allowlist" },
  { value: "MERCHANT_BLOCKLIST", label: "Merchant blocklist" },
  { value: "APPROVAL_REQUIRED", label: "Approval required" },
  { value: "TIME_WINDOW", label: "Time window" },
];

const baseSchema = z.object({
  name: z.string().min(1, "Name is required").max(255),
  type: z.enum(["SPEND_LIMIT", "MERCHANT_ALLOWLIST", "MERCHANT_BLOCKLIST", "APPROVAL_REQUIRED", "TIME_WINDOW"]),
  description: z.string().max(1000).optional().or(z.literal("")),
  // Config fields (validated per type)
  limitMinor: z.coerce.number().int().min(0).optional(),
  interval: z.enum(["daily", "weekly", "monthly"]).optional(),
  merchantIds: z.string().optional(), // comma-separated UUIDs
  thresholdMinor: z.coerce.number().int().min(0).optional(),
  startHour: z.coerce.number().int().min(0).max(23).optional(),
  endHour: z.coerce.number().int().min(0).max(23).optional(),
  timezone: z.string().min(1).max(64).optional(),
});

type FormData = z.infer<typeof baseSchema>;

function parseMerchantIds(s: string): string[] {
  return s
    .split(/[\s,]+/)
    .map((x) => x.trim())
    .filter(Boolean);
}

export interface CreatePolicyFormProps {
  open: boolean;
  onClose: () => void;
}

export function CreatePolicyForm({ open, onClose }: CreatePolicyFormProps) {
  const createPolicy = useCreatePolicy();
  const {
    register,
    watch,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<FormData>({
    resolver: zodResolver(baseSchema),
    defaultValues: {
      name: "",
      type: "SPEND_LIMIT",
      description: "",
      limitMinor: 0,
      interval: "daily",
      merchantIds: "",
      thresholdMinor: 0,
      startHour: 9,
      endHour: 17,
      timezone: "UTC",
    },
  });

  const type = watch("type");

  const buildConfig = (data: FormData): object => {
    switch (data.type) {
      case "SPEND_LIMIT":
        return {
          type: "SPEND_LIMIT",
          limitMinor: Number(data.limitMinor) ?? 0,
          interval: data.interval ?? "daily",
        };
      case "MERCHANT_ALLOWLIST":
        return {
          type: "MERCHANT_ALLOWLIST",
          merchantIds: parseMerchantIds(data.merchantIds ?? ""),
        };
      case "MERCHANT_BLOCKLIST":
        return {
          type: "MERCHANT_BLOCKLIST",
          merchantIds: parseMerchantIds(data.merchantIds ?? ""),
        };
      case "APPROVAL_REQUIRED":
        return {
          type: "APPROVAL_REQUIRED",
          thresholdMinor: Number(data.thresholdMinor) ?? 0,
        };
      case "TIME_WINDOW":
        return {
          type: "TIME_WINDOW",
          startHour: Number(data.startHour) ?? 9,
          endHour: Number(data.endHour) ?? 17,
          timezone: data.timezone ?? "UTC",
        };
      default:
        return {};
    }
  };

  const onSubmit = async (data: FormData) => {
    try {
      await createPolicy.mutateAsync({
        name: data.name,
        type: data.type as PolicyType,
        description: data.description || undefined,
        config: buildConfig(data),
      });
      toast.success("Policy created");
      reset();
      onClose();
    } catch (e) {
      const message = e instanceof Error ? e.message : "Failed to create policy";
      toast.error(message);
    }
  };

  return (
    <FormDrawer
      open={open}
      onClose={onClose}
      title="Create Policy"
      description="Define a new spending or approval policy."
    >
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="space-y-6">
          <FormSection title="Details">
            <FormField label="Name" error={errors.name?.message} htmlFor="policy-name">
              <Input id="policy-name" placeholder="e.g. Daily cap" error={!!errors.name} {...register("name")} />
            </FormField>
            <FormField label="Type" error={errors.type?.message} htmlFor="policy-type">
              <SelectField
                id="policy-type"
                options={policyTypes}
                error={!!errors.type}
                {...register("type")}
              />
            </FormField>
            <FormField label="Description (optional)" error={errors.description?.message} htmlFor="policy-desc">
              <TextareaField
                id="policy-desc"
                placeholder="Optional description"
                error={!!errors.description}
                {...register("description")}
              />
            </FormField>
          </FormSection>

          <FormSection title="Config" description="Settings depend on policy type.">
            {type === "SPEND_LIMIT" && (
              <>
                <FormField label="Limit (minor units)" hint="e.g. 10000 = $100.00" error={errors.limitMinor?.message}>
                  <Input type="number" min={0} error={!!errors.limitMinor} {...register("limitMinor")} />
                </FormField>
                <FormField label="Interval" error={errors.interval?.message}>
                  <SelectField
                    options={[
                      { value: "daily", label: "Daily" },
                      { value: "weekly", label: "Weekly" },
                      { value: "monthly", label: "Monthly" },
                    ]}
                    error={!!errors.interval}
                    {...register("interval")}
                  />
                </FormField>
              </>
            )}
            {(type === "MERCHANT_ALLOWLIST" || type === "MERCHANT_BLOCKLIST") && (
              <FormField
                label="Merchant IDs"
                hint="Comma-separated UUIDs"
                error={errors.merchantIds?.message}
              >
                <TextareaField
                  placeholder="uuid1, uuid2, ..."
                  error={!!errors.merchantIds}
                  {...register("merchantIds")}
                />
              </FormField>
            )}
            {type === "APPROVAL_REQUIRED" && (
              <FormField
                label="Threshold (minor units)"
                hint="Amount above which approval is required"
                error={errors.thresholdMinor?.message}
              >
                <Input type="number" min={0} error={!!errors.thresholdMinor} {...register("thresholdMinor")} />
              </FormField>
            )}
            {type === "TIME_WINDOW" && (
              <>
                <FormField label="Start hour (0–23)" error={errors.startHour?.message}>
                  <Input type="number" min={0} max={23} error={!!errors.startHour} {...register("startHour")} />
                </FormField>
                <FormField label="End hour (0–23)" error={errors.endHour?.message}>
                  <Input type="number" min={0} max={23} error={!!errors.endHour} {...register("endHour")} />
                </FormField>
                <FormField label="Timezone" error={errors.timezone?.message}>
                  <Input placeholder="e.g. UTC" error={!!errors.timezone} {...register("timezone")} />
                </FormField>
              </>
            )}
          </FormSection>
        </div>
        <SubmitBar
          isLoading={createPolicy.isPending}
          submitLabel="Create Policy"
          onCancel={onClose}
          error={createPolicy.error instanceof Error ? createPolicy.error.message : undefined}
        />
      </form>
    </FormDrawer>
  );
}
