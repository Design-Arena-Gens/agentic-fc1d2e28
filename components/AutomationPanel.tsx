"use client";

import { AutomationRule, Platform } from "@/lib/types";
import { generateId } from "@/lib/id";
import { Switch } from "@headlessui/react";
import clsx from "clsx";
import { useState } from "react";

const anyPlatforms: (Platform | "Any")[] = [
  "Any",
  "Twitter",
  "LinkedIn",
  "Instagram",
  "Facebook",
  "TikTok",
  "YouTube"
];

type AutomationPanelProps = {
  rules: AutomationRule[];
  onUpsert: (rule: AutomationRule) => void;
  onDelete: (id: string) => void;
};

export default function AutomationPanel({ rules, onUpsert, onDelete }: AutomationPanelProps) {
  const [draftRule, setDraftRule] = useState({
    name: "Auto-approve evergreen content",
    platform: "Any" as AutomationRule["platform"],
    autoApprove: false,
    description: "Posts tagged as evergreen get fast-tracked"
  });

  function handleCreateRule(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const now = new Date().toISOString();
    onUpsert({
      id: generateId("rule"),
      name: draftRule.name.trim(),
      platform: draftRule.platform,
      autoApprove: draftRule.autoApprove,
      description: draftRule.description.trim(),
      enabled: true,
      createdAt: now
    });
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-slate-900">Automation guardrails</h2>
        <p className="text-sm text-slate-500">
          Define when posts can skip manual approval. All automated actions still require final
          confirmation before publication.
        </p>
      </div>

      <form className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4" onSubmit={handleCreateRule}>
        <label className="space-y-1 text-sm">
          <span className="font-medium text-slate-700">Rule name</span>
          <input
            value={draftRule.name}
            onChange={(event) => setDraftRule((prev) => ({ ...prev, name: event.target.value }))}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-primary focus:ring-2 focus:ring-primary/30"
            required
          />
        </label>
        <label className="space-y-1 text-sm">
          <span className="font-medium text-slate-700">Platform</span>
          <select
            value={draftRule.platform}
            onChange={(event) =>
              setDraftRule((prev) => ({ ...prev, platform: event.target.value as AutomationRule["platform"] }))
            }
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-primary focus:ring-2 focus:ring-primary/30"
          >
            {anyPlatforms.map((platform) => (
              <option key={platform} value={platform}>
                {platform}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1 text-sm">
          <span className="font-medium text-slate-700">Description</span>
          <textarea
            rows={2}
            value={draftRule.description}
            onChange={(event) => setDraftRule((prev) => ({ ...prev, description: event.target.value }))}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-primary focus:ring-2 focus:ring-primary/30"
          />
        </label>
        <Switch.Group as="div" className="flex items-center justify-between">
          <div>
            <Switch.Label className="text-sm font-medium text-slate-700">
              Auto-approve posts that match
            </Switch.Label>
            <Switch.Description className="text-xs text-slate-500">
              Auto-approved posts still require your manual publish action unless another rule handles
              scheduling.
            </Switch.Description>
          </div>
          <Switch
            checked={draftRule.autoApprove}
            onChange={(checked) => setDraftRule((prev) => ({ ...prev, autoApprove: checked }))}
            className={clsx(
              draftRule.autoApprove ? "bg-primary" : "bg-slate-200",
              "relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            )}
          >
            <span
              aria-hidden="true"
              className={clsx(
                draftRule.autoApprove ? "translate-x-5" : "translate-x-0",
                "pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition"
              )}
            />
          </Switch>
        </Switch.Group>
        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center justify-center rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-600"
          >
            Add rule
          </button>
        </div>
      </form>

      <div className="mt-6 space-y-3">
        {rules.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-center text-sm text-slate-500">
            No automation rules yet. Create one to fast-track trusted content.
          </p>
        ) : (
          rules.map((rule) => (
            <div key={rule.id} className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
              <div>
                <p className="text-sm font-semibold text-slate-900">{rule.name}</p>
                <p className="text-xs text-slate-500">
                  Applies to {rule.platform} · {rule.autoApprove ? "Auto-approves" : "Requires manual review"}
                </p>
                {rule.description ? (
                  <p className="mt-2 text-sm text-slate-600">{rule.description}</p>
                ) : null}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onUpsert({
                      ...rule,
                      enabled: !rule.enabled
                    })
                  }
                  className={clsx(
                    "rounded-lg px-3 py-1.5 text-xs font-semibold transition",
                    rule.enabled
                      ? "bg-emerald-100 text-emerald-600 hover:bg-emerald-200"
                      : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                  )}
                >
                  {rule.enabled ? "Enabled" : "Disabled"}
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(rule.id)}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-500 transition hover:bg-slate-100"
                >
                  Remove
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
