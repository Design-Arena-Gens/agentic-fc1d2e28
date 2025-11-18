"use client";

import { useMemo, useState } from "react";
import TemplateForm from "@/components/TemplateForm";
import TemplateList from "@/components/TemplateList";
import PostComposer from "@/components/PostComposer";
import ApprovalBoard, { BoardAction } from "@/components/ApprovalBoard";
import AutomationPanel from "@/components/AutomationPanel";
import KPIHighlights from "@/components/KPIHighlights";
import { useAutomationRules, useScheduledPosts, useTemplates } from "@/lib/storage";
import { AutomationRule, ScheduledPost, Template } from "@/lib/types";

export default function HomePage() {
  const [templates, setTemplates] = useTemplates();
  const [posts, setPosts] = useScheduledPosts();
  const [rules, setRules] = useAutomationRules();

  const [activeTemplate, setActiveTemplate] = useState<Template | null>(null);
  const [activePost, setActivePost] = useState<ScheduledPost | null>(null);

  const stats = useMemo(() => ({ templates, posts }), [templates, posts]);

  function upsertTemplate(template: Template) {
    setTemplates((prev) => {
      const exists = prev.some((item) => item.id === template.id);
      if (exists) {
        return prev.map((item) => (item.id === template.id ? template : item));
      }
      return [template, ...prev];
    });
    setActiveTemplate(null);
  }

  function deleteTemplate(id: string) {
    setTemplates((prev) => prev.filter((template) => template.id !== id));
    if (activeTemplate?.id === id) {
      setActiveTemplate(null);
    }
  }

  function createOrUpdatePost(post: ScheduledPost) {
    setPosts((prev) => {
      const exists = prev.some((item) => item.id === post.id);
      if (exists) {
        return prev.map((item) => (item.id === post.id ? post : item));
      }
      return [post, ...prev];
    });
    setActivePost(null);
  }

  function handleDraft(post: ScheduledPost) {
    createOrUpdatePost({ ...post, status: "draft" });
  }

  function applyAutomation(post: ScheduledPost): ScheduledPost {
    const matchingRule = rules.find(
      (rule) =>
        rule.enabled &&
        rule.autoApprove &&
        (rule.platform === "Any" || rule.platform === post.platform)
    );

    if (!matchingRule) return post;

    const status: ScheduledPost["status"] = post.scheduledFor ? "scheduled" : "approved";

    return {
      ...post,
      status,
      approverComment: `Auto-approved via ${matchingRule.name}`
    };
  }

  function handleSubmitForApproval(post: ScheduledPost) {
    const payload = applyAutomation({ ...post, status: "pending" });
    createOrUpdatePost(payload);
  }

  function handleBoardAction(action: BoardAction) {
    switch (action.type) {
      case "edit":
        setActivePost(action.post);
        return;
      case "approve": {
        setPosts((prev) =>
          prev.map((post) => {
            if (post.id !== action.post.id) return post;

            const nextStatus = (() => {
              if (post.status === "draft" || post.status === "changes_requested") {
                return "pending" as const;
              }
              if (post.scheduledFor) return "scheduled" as const;
              return "approved" as const;
            })();

            return {
              ...post,
              status: nextStatus,
              updatedAt: new Date().toISOString()
            };
          })
        );
        return;
      }
      case "request_changes": {
        setPosts((prev) =>
          prev.map((post) =>
            post.id === action.post.id
              ? {
                  ...post,
                  status: "changes_requested",
                  approverComment: "Revisions requested",
                  updatedAt: new Date().toISOString()
                }
              : post
          )
        );
        return;
      }
      case "publish": {
        setPosts((prev) =>
          prev.map((post) =>
            post.id === action.post.id
              ? {
                  ...post,
                  status: "published",
                  updatedAt: new Date().toISOString()
                }
              : post
          )
        );
        return;
      }
      case "delete": {
        setPosts((prev) => prev.filter((post) => post.id !== action.post.id));
        return;
      }
      default:
        return;
    }
  }

  function upsertRule(rule: AutomationRule) {
    setRules((prev) => {
      const exists = prev.some((item) => item.id === rule.id);
      if (exists) {
        return prev.map((item) => (item.id === rule.id ? rule : item));
      }
      return [rule, ...prev];
    });
  }

  function deleteRule(id: string) {
    setRules((prev) => prev.filter((rule) => rule.id !== id));
  }

  return (
    <main className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Agentic social automation</h1>
          <p className="text-sm text-slate-500">
            Build templates, route approvals, and publish confidently across your channels.
          </p>
        </div>
      </header>

      <KPIHighlights posts={stats.posts} templates={stats.templates} />

      <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="space-y-6">
          <TemplateForm
            onSave={upsertTemplate}
            activeTemplate={activeTemplate}
            onCancelEdit={() => setActiveTemplate(null)}
          />
          <TemplateList
            templates={templates}
            onSelect={(template) => {
              setActiveTemplate(template);
            }}
            onDelete={deleteTemplate}
            activeTemplateId={activeTemplate?.id}
          />
        </div>
        <div className="space-y-6">
          <PostComposer
            templates={templates}
            onCreateDraft={handleDraft}
            onSubmitForApproval={handleSubmitForApproval}
            activePost={activePost}
            mode={activePost ? "edit" : "create"}
          />
          <AutomationPanel rules={rules} onUpsert={upsertRule} onDelete={deleteRule} />
        </div>
      </div>

      <ApprovalBoard posts={posts} onAction={handleBoardAction} />
    </main>
  );
}
