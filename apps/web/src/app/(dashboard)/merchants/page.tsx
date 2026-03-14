import { PageHeader, SectionCard, SearchInput, FilterBar, EmptyState } from "@/components/ui";

export default function MerchantsPage() {
  return (
    <div className="space-y-6">
        <PageHeader
          title="Merchants"
          description="View and manage merchant records used in transactions."
        />
        <FilterBar>
          <SearchInput placeholder="Search merchants..." className="w-full sm:w-64" />
        </FilterBar>
        <SectionCard title="Merchants" description="Merchant directory">
          <EmptyState
            title="No merchants yet"
            description="Merchants are created when transactions reference them."
          />
        </SectionCard>
    </div>
  );
}
