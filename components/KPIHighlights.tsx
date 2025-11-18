"use client";

import { ScheduledPost, Template } from "@/lib/types";
import { formatDistanceToNow } from "date-fns";

function countByStatus(posts: ScheduledPost[]) {
  return posts.reduce(
    (acc, post) => {
      acc[post.status] = (acc[post.status] ?? 0) + 1;
      return acc;
    },
    {} as Record<ScheduledPost["status"], number>
  );
}

type KPIHighlightsProps = {
  posts: ScheduledPost[];
  templates: Template[];
};

const highlightCopy = [
  {
    label: "Templates",
    helper: "Reusable formats ready to go"
  },
  {
    label: "Awaiting approval",
    helper: "Stakeholder review needed"
  },
  {
    label: "Scheduled",
    helper: "Will auto-publish"
  }
];

export default function KPIHighlights({ posts, templates }: KPIHighlightsProps) {
  const counts = countByStatus(posts);
  const lastPublished = posts
    .filter((post) => post.status === "published")
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())[0];

  return (
    <section className="grid gap-3 md:grid-cols-3">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <p className="text-xs uppercase tracking-wide text-slate-500">{highlightCopy[0].label}</p>
        <p className="mt-2 text-3xl font-semibold text-slate-900">{templates.length}</p>
        <p className="mt-1 text-xs text-slate-500">{highlightCopy[0].helper}</p>
      </div>
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <p className="text-xs uppercase tracking-wide text-slate-500">{highlightCopy[1].label}</p>
        <p className="mt-2 text-3xl font-semibold text-slate-900">{counts["pending"] ?? 0}</p>
        <p className="mt-1 text-xs text-slate-500">{highlightCopy[1].helper}</p>
      </div>
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <p className="text-xs uppercase tracking-wide text-slate-500">{highlightCopy[2].label}</p>
        <p className="mt-2 text-3xl font-semibold text-slate-900">{(counts["scheduled"] ?? 0) + (counts["approved"] ?? 0)}</p>
        <p className="mt-1 text-xs text-slate-500">
          {lastPublished
            ? `Last published ${formatDistanceToNow(new Date(lastPublished.updatedAt), {
                addSuffix: true
              })}`
            : "No posts published yet"}
        </p>
      </div>
    </section>
  );
}
