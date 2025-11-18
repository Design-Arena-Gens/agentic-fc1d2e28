"use client";

import { Template } from "@/lib/types";
import { formatRelative } from "date-fns";
import { PencilIcon, TrashIcon } from "@heroicons/react/24/outline";

export type TemplateListProps = {
  templates: Template[];
  onSelect: (template: Template) => void;
  onDelete: (id: string) => void;
  activeTemplateId?: string | null;
};

export default function TemplateList({
  templates,
  onSelect,
  onDelete,
  activeTemplateId
}: TemplateListProps) {
  if (templates.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500 shadow-sm">
        No templates yet. Create one to kickstart your automation workflow.
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      {templates.map((template) => (
        <article
          key={template.id}
          className={
            "group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-primary/40 hover:shadow"
          }
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-slate-900">{template.name}</h3>
              <p className="text-xs uppercase tracking-wide text-primary">{template.platform}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                className="rounded-full border border-slate-200 p-2 text-slate-500 transition hover:border-primary/30 hover:text-primary"
                onClick={() => onSelect(template)}
                aria-label="Edit template"
              >
                <PencilIcon className="h-4 w-4" />
              </button>
              <button
                type="button"
                className="rounded-full border border-slate-200 p-2 text-slate-500 transition hover:border-rose-200 hover:text-rose-500"
                onClick={() => onDelete(template.id)}
                aria-label="Delete template"
              >
                <TrashIcon className="h-4 w-4" />
              </button>
            </div>
          </div>
          <p className="mt-3 text-sm text-slate-600">{template.description || "No description"}</p>
          <pre className="mt-4 max-h-40 overflow-y-auto rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-700">
            <code>{template.content}</code>
          </pre>
          <div className="mt-4 flex items-center justify-between text-xs text-slate-400">
            <span>
              Updated {formatRelative(new Date(template.updatedAt), new Date())}
            </span>
            {activeTemplateId === template.id ? (
              <span className="font-medium text-primary">Selected for editing</span>
            ) : null}
          </div>
        </article>
      ))}
    </div>
  );
}
