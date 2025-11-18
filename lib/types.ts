export type Platform = "Twitter" | "LinkedIn" | "Instagram" | "Facebook" | "TikTok" | "YouTube";

export type Template = {
  id: string;
  name: string;
  platform: Platform;
  description: string;
  content: string;
  createdAt: string;
  updatedAt: string;
};

export type ApprovalStatus = "draft" | "pending" | "approved" | "changes_requested" | "scheduled" | "published";

export type ScheduledPost = {
  id: string;
  templateId: string;
  platform: Platform;
  title: string;
  content: string;
  scheduledFor?: string;
  status: ApprovalStatus;
  createdAt: string;
  updatedAt: string;
  lastEditedBy?: string;
  approverComment?: string;
  variables: Record<string, string>;
};

export type AutomationRule = {
  id: string;
  name: string;
  platform: Platform | "Any";
  autoApprove: boolean;
  description?: string;
  enabled: boolean;
  createdAt: string;
};
