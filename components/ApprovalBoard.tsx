"use client";

import { ScheduledPost } from "@/lib/types";
import { CheckIcon, ClockIcon, PencilIcon, XCircleIcon } from "@heroicons/react/24/outline";
import { format, formatDistanceToNow } from "date-fns";
import clsx from "clsx";

export type BoardAction =
  | { type: "approve"; post: ScheduledPost }
  | { type: "request_changes"; post: ScheduledPost }
  | { type: "publish"; post: ScheduledPost }
  | { type: "delete"; post: ScheduledPost }
  | { type: "edit"; post: ScheduledPost };

export type ApprovalBoardProps = {
  posts: ScheduledPost[];
  onAction: (action: BoardAction) => void;
};

const statusCopy: Record<ScheduledPost["status"], string> = {
  draft: "Draft",
  pending: "Pending approval",
  approved: "Approved",
  changes_requested: "Changes requested",
  scheduled: "Scheduled",
  published: "Published"
};

function StatusBadge({ status }: { status: ScheduledPost["status"] }) {
  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-medium",
        status === "pending" && "bg-amber-100 text-amber-700",
        status === "approved" && "bg-green-100 text-green-700",
        status === "draft" && "bg-slate-100 text-slate-600",
        status === "scheduled" && "bg-blue-100 text-blue-700",
        status === "changes_requested" && "bg-rose-100 text-rose-600",
        status === "published" && "bg-emerald-100 text-emerald-700"
      )}
    >
      {statusCopy[status]}
    </span>
  );
}

function PostCard({ post, onAction }: { post: ScheduledPost; onAction: ApprovalBoardProps["onAction"] }) {
  return (
    <article className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-slate-900">{post.title}</h3>
          <p className="text-xs uppercase tracking-wide text-primary">{post.platform}</p>
        </div>
        <StatusBadge status={post.status} />
      </div>

      <p className="mt-4 whitespace-pre-line text-sm text-slate-700">{post.content}</p>

      <dl className="mt-4 grid gap-2 text-xs text-slate-500">
        <div className="flex items-center gap-2">
          <dt className="font-medium text-slate-600">Created</dt>
          <dd>{formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}</dd>
        </div>
        {post.scheduledFor ? (
          <div className="flex items-center gap-2">
            <dt className="font-medium text-slate-600">Scheduled for</dt>
            <dd>{format(new Date(post.scheduledFor), "PPpp")}</dd>
          </div>
        ) : null}
      </dl>

      <div className="mt-auto flex flex-wrap items-center gap-2 pt-6">
        <button
          type="button"
          onClick={() => onAction({ type: "edit", post })}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-100"
        >
          <PencilIcon className="h-4 w-4" />
          Edit
        </button>
        {post.status === "draft" ? (
          <button
            type="button"
            onClick={() => onAction({ type: "approve", post })}
            className="inline-flex items-center gap-1 rounded-lg bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary transition hover:bg-primary/20"
          >
            <ClockIcon className="h-4 w-4" />
            Send for approval
          </button>
        ) : null}
        {post.status === "pending" ? (
          <>
            <button
              type="button"
              onClick={() => onAction({ type: "approve", post })}
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-600"
            >
              <CheckIcon className="h-4 w-4" />
              Approve
            </button>
            <button
              type="button"
              onClick={() => onAction({ type: "request_changes", post })}
              className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-100"
            >
              <XCircleIcon className="h-4 w-4" />
              Request changes
            </button>
          </>
        ) : null}
        {post.status === "approved" || post.status === "scheduled" ? (
          <button
            type="button"
            onClick={() => onAction({ type: "publish", post })}
            className="inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-600"
          >
            Publish now
          </button>
        ) : null}
        <button
          type="button"
          onClick={() => onAction({ type: "delete", post })}
          className="ml-auto inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-500 transition hover:bg-slate-100"
        >
          Remove
        </button>
      </div>
    </article>
  );
}

const groups: { title: string; description: string; statuses: ScheduledPost["status"][] }[] = [
  {
    title: "Pending approval",
    description: "Awaiting stakeholder sign-off",
    statuses: ["pending"]
  },
  {
    title: "Drafts",
    description: "Still being prepared before submission",
    statuses: ["draft", "changes_requested"]
  },
  {
    title: "Scheduled",
    description: "Approved and scheduled for release",
    statuses: ["approved", "scheduled"]
  },
  {
    title: "Published",
    description: "Already sent to social feeds",
    statuses: ["published"]
  }
];

export default function ApprovalBoard({ posts, onAction }: ApprovalBoardProps) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-lg font-semibold text-slate-900">Post pipeline</h2>
      <p className="text-sm text-slate-500">
        Track drafts, approvals, and publication status in one unified board.
      </p>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        {groups.map((group) => {
          const items = posts.filter((post) => group.statuses.includes(post.status));
          return (
            <div key={group.title} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <h3 className="text-sm font-semibold text-slate-800">{group.title}</h3>
              <p className="text-xs text-slate-500">{group.description}</p>
              <div className="mt-4 grid gap-3">
                {items.length > 0 ? (
                  items.map((post) => (
                    <PostCard key={post.id} post={post} onAction={onAction} />
                  ))
                ) : (
                  <p className="rounded-lg border border-dashed border-slate-300 bg-white p-4 text-center text-xs text-slate-400">
                    Nothing here yet.
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
