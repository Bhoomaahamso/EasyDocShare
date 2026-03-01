interface ChecklistItem {
  name: string;
  required: boolean;
}

interface ChecklistSidebarProps {
  items: ChecklistItem[];
  requireds: number;
}

export function ChecklistSidebar({ items, requireds }: ChecklistSidebarProps) {
  return (
    <div className="space-y-4 w-full rounded-lg border border-surface-border shadow-sm p-6 bg-white h-fit">
      <h1 className="text-xl font-semibold text-slate-900">Checklist</h1>
      <h3 className="text-xl font-medium">
        ({requireds} Required Item{requireds > 1 && "s"})
      </h3>
      {items.map((val, i) => (
        <div key={i} className="flex justify-between">
          <h5>
            {i + 1}. {val?.name}
          </h5>
          {!val.required && (
            <p className="text-brand-600 bg-brand-100 font-semibold rounded-full px-2">
              Optional
            </p>
          )}
        </div>
      ))}
    </div>
  );
}
