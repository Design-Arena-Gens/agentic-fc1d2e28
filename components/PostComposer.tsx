"use client";

import { useEffect, useMemo, useState } from "react";
import { Template, ScheduledPost } from "@/lib/types";
import { extractPlaceholders, fillTemplate } from "@/lib/placeholders";
import { generateId } from "@/lib/id";
import { CalendarIcon, CheckCircleIcon } from "@heroicons/react/24/outline";

const EMPTY_VARIABLES: Record<string, string> = {};

export type ComposerMode = "create" | "edit";

export type PostComposerProps = {
  templates: Template[];
  onCreateDraft: (post: ScheduledPost) => void;
  onSubmitForApproval: (post: ScheduledPost) => void;
  activePost?: ScheduledPost | null;
  mode?: ComposerMode;
};

type FormState = {
  templateId: string;
  title: string;
  scheduledFor: string;
  variables: Record<string, string>;
};

const DEFAULT_STATE: FormState = {
  templateId: "",
  title: "",
  scheduledFor: "",
  variables: EMPTY_VARIABLES
};

export default function PostComposer({
  templates,
  onCreateDraft,
  onSubmitForApproval,
  activePost,
  mode = "create"
}: PostComposerProps) {
  const [state, setState] = useState<FormState>(DEFAULT_STATE);

  useEffect(() => {
    if (activePost) {
      setState({
        templateId: activePost.templateId,
        title: activePost.title,
        scheduledFor: activePost.scheduledFor ?? "",
        variables: activePost.variables || {}
      });
    } else {
      setState((prev) => ({
        ...DEFAULT_STATE,
        templateId: templates[0]?.id ?? ""
      }));
    }
  }, [activePost, templates]);

  const selectedTemplate = useMemo(
    () => templates.find((template) => template.id === state.templateId) ?? null,
    [state.templateId, templates]
  );

  const placeholders = useMemo(() => {
    if (!selectedTemplate) return [];
    return extractPlaceholders(selectedTemplate.content);
  }, [selectedTemplate]);

  useEffect(() => {
    if (!selectedTemplate) return;

    const nextVariables: Record<string, string> = {};
    for (const key of placeholders) {
      nextVariables[key] = state.variables[key] ?? "";
    }

    setState((prev) => ({ ...prev, variables: nextVariables }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedTemplate?.id]);

  function handleVariableChange(id: string, value: string) {
    setState((prev) => ({
      ...prev,
      variables: {
        ...prev.variables,
        [id]: value
      }
    }));
  }

  function createPostPayload(status: ScheduledPost["status"]): ScheduledPost {
    const now = new Date().toISOString();
    const template = selectedTemplate!;

    return {
      id: activePost?.id ?? generateId("post"),
      templateId: template.id,
      platform: template.platform,
      title: state.title || template.name,
      content: fillTemplate(template.content, state.variables),
      scheduledFor: state.scheduledFor || undefined,
      status,
      createdAt: activePost?.createdAt ?? now,
      updatedAt: now,
      variables: state.variables
    };
  }

  function handleSubmit(status: ScheduledPost["status"]) {
    if (!selectedTemplate) return;

    const payload = createPostPayload(status);

    if (status === "draft") {
      onCreateDraft(payload);
    } else {
      onSubmitForApproval(payload);
    }
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Compose post</h2>
          <p className="text-sm text-slate-500">
            Attach a template, personalise the variables, and queue it for approval.
          </p>
        </div>
        {state.scheduledFor ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
            <CalendarIcon className="h-4 w-4" />
            Scheduled
          </span>
        ) : null}
      </div>

      <div className="mt-6 space-y-4">
        <label className="space-y-1 text-sm">
          <span className="font-medium text-slate-700">Template</span>
          <select
            value={state.templateId}
            onChange={(event) =>
              setState((prev) => ({ ...prev, templateId: event.target.value }))
            }
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-primary focus:ring-2 focus:ring-primary/30"
          >
            <option value="">Select a template</option>
            {templates.map((template) => (
              <option key={template.id} value={template.id}>
                {template.name} · {template.platform}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-1 text-sm">
          <span className="font-medium text-slate-700">Internal title</span>
          <input
            value={state.title}
            onChange={(event) => setState((prev) => ({ ...prev, title: event.target.value }))}
            placeholder="November product spotlight"
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-primary focus:ring-2 focus:ring-primary/30"
          />
        </label>

        <label className="space-y-1 text-sm">
          <span className="font-medium text-slate-700">Schedule</span>
          <input
            type="datetime-local"
            value={state.scheduledFor}
            onChange={(event) => setState((prev) => ({ ...prev, scheduledFor: event.target.value }))}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-primary focus:ring-2 focus:ring-primary/30"
          />
        </label>

        {selectedTemplate ? (
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Variables
              </h3>
              {placeholders.length === 0 ? (
                <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4 text-sm text-slate-500">
                  This template has no placeholders. You can still schedule it directly.
                </p>
              ) : (
                <div className="grid gap-3">
                  {placeholders.map((placeholder) => (
                    <label key={placeholder} className="space-y-1 text-sm">
                      <span className="font-medium text-slate-700">
                        {placeholder}
                      </span>
                      <input
                        required
                        value={state.variables[placeholder] ?? ""}
                        onChange={(event) => handleVariableChange(placeholder, event.target.value)}
                        placeholder={`Value for ${placeholder}`}
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-primary focus:ring-2 focus:ring-primary/30"
                      />
                    </label>
                  ))}
                </div>
              )}
            </div>
            <div className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Preview
              </h3>
              <article className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
                {fillTemplate(selectedTemplate.content, state.variables)
                  .split("\n")
                  .map((line, index) => (
                    <p key={`${line}-${index}`} className="whitespace-pre-wrap">
                      {line}
                    </p>
                  ))}
              </article>
            </div>
          </div>
        ) : (
          <p className="text-sm text-slate-500">Select a template to configure your post variables.</p>
        )}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
        <button
          type="button"
          disabled={!selectedTemplate}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition enabled:hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
          onClick={() => handleSubmit("draft")}
        >
          Save draft
        </button>
        <button
          type="button"
          disabled={!selectedTemplate}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white shadow-sm transition enabled:hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-60"
          onClick={() => handleSubmit("pending")}
        >
          <CheckCircleIcon className="h-4 w-4" />
          Submit for approval
        </button>
      </div>
    </section>
  );
}
