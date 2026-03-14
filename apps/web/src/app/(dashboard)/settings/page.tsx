import { PageHeader, SectionCard } from "@/components/ui";

export default function SettingsPage() {
  return (
    <div className="space-y-6">
        <PageHeader
          title="Settings"
          description="Platform and account preferences."
        />
        <SectionCard title="General" description="Basic configuration">
          <p className="text-sm text-text-muted">
            Configure platform and account preferences. Additional options will appear here as they are enabled.
          </p>
        </SectionCard>
    </div>
  );
}
