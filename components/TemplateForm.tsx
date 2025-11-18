"use client";

import { useEffect, useMemo, useState } from "react";
import { Template, Platform } from "@/lib/types";
import { generateId } from "@/lib/id";
import { extractPlaceholders } from "@/lib/placeholders";
import clsx from "clsx";

const platforms: Platform[] = [
  "Twitter",
  "LinkedIn",
  "Instagram",
  "Facebook",
  "TikTok",
  "YouTube"
];

type TemplateFormProps = {
  onSave: (template: Template) => void;
  activeTemplate?: Template | null;
  onCancelEdit?: () => void;
};

type FormState = {
  name: string;
  description: string;
  platform: Platform;
  content: string;
};

const DEFAULT_STATE: FormState = {
  name: "",
  description: "",
  platform: "Twitter",
  content: ""
};

export default function TemplateForm({
  onSave,
  activeTemplate,
  onCancelEdit
}: TemplateFormProps) {
  const [state, setState] = useState<FormState>(DEFAULT_STATE);

  useEffect(() => {
    if (activeTemplate) {
      setState({
        name: activeTemplate.name,
        description: activeTemplate.description,
        platform: activeTemplate.platform,
        content: activeTemplate.content
      });
    } else {
      setState(DEFAULT_STATE);
    }
  }, [activeTemplate]);

  const placeholders = useMemo(() => extractPlaceholders(state.content), [state.content]);

  const isEditing = Boolean(activeTemplate);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const now = new Date().toISOString();
    const template: Template = {
      id: activeTemplate?.id ?? generateId("tpl"),
      name: state.name.trim(),
      description: state.description.trim(),
      platform: state.platform,
      content: state.content,
      createdAt: activeTemplate?.createdAt ?? now,
      updatedAt: now
    };

    onSave(template);
    setState(DEFAULT_STATE);
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Template Builder</h2>
          <p className="text-sm text-slate-500">
            Use double braces like {'{{example}}'} to define dynamic placeholders.
          </p>
        </div>
        {isEditing ? (
          <span className="inline-flex items-center rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700">
            Editing
          </span>
        ) : null}
      </div>
      <form className="space-y-4" onSubmit={handleSubmit}>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-1 text-sm">
            <span className="font-medium text-slate-700">Template name</span>
            <input
              required
              value={state.name}
              onChange={(event) => setState((prev) => ({ ...prev, name: event.target.value }))}
              placeholder="Product launch teaser"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-primary focus:ring-2 focus:ring-primary/30"
            />
          </label>
          <label className="space-y-1 text-sm">
            <span className="font-medium text-slate-700">Platform</span>
            <select
              value={state.platform}
              onChange={(event) =>
                setState((prev) => ({ ...prev, platform: event.target.value as Platform }))
              }
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-primary focus:ring-2 focus:ring-primary/30"
            >
              {platforms.map((platform) => (
                <option key={platform} value={platform}>
                  {platform}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label className="space-y-1 text-sm">
          <span className="font-medium text-slate-700">Short description</span>
          <input
            value={state.description}
            onChange={(event) => setState((prev) => ({ ...prev, description: event.target.value }))}
            placeholder="Teases the new AI feature launch"
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-primary focus:ring-2 focus:ring-primary/30"
          />
        </label>
        <label className="space-y-1 text-sm">
          <span className="flex items-center justify-between font-medium text-slate-700">
            Template content
            <span className="text-xs text-slate-400">Supports placeholders like {'{{cta}}'}</span>
          </span>
          <textarea
            required
            rows={6}
            value={state.content}
            onChange={(event) => setState((prev) => ({ ...prev, content: event.target.value }))}
            placeholder={`🚀 {{headline}}\n\n{{body}}\n\n👉 {{cta}}`}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-primary focus:ring-2 focus:ring-primary/30"
          />
        </label>

        {placeholders.length > 0 ? (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Detected variables
            </p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {placeholders.map((placeholder) => (
                <li
                  key={placeholder}
                  className="inline-flex items-center rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-medium text-primary"
                >
                  {"{{"}
                  {placeholder}
                  {"}}"}
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p className="text-xs text-slate-400">
            Add placeholders with double braces to personalise each post instance automatically.
          </p>
        )}

        <div className="flex items-center justify-between gap-3">
          {isEditing ? (
            <button
              type="button"
              onClick={onCancelEdit}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
            >
              Cancel edit
            </button>
          ) : (
            <div />
          )}
          <button
            type="submit"
            className={clsx(
              "inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-white shadow-sm transition",
              "bg-primary hover:bg-blue-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            )}
          >
            {isEditing ? "Update template" : "Save template"}
          </button>
        </div>
      </form>
    </section>
  );
}
