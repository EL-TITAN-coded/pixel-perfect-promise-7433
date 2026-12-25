import { Construction } from "lucide-react";

import { EmptyState, PageHeader } from "./ui";

/** Honest notice for a section whose screen has not been built yet. */
export function NotBuiltYet({ title }: { title: string }) {
  return (
    <div>
      <PageHeader title={title} />
      <div className="card-surface">
        <EmptyState icon={Construction} title="This section has not been built yet" description={`The ${title} screen is still to be added to this prototype.`} />
      </div>
    </div>
  );
}
