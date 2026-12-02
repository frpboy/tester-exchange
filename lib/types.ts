export type Platform = "android" | "ios" | "both";

export type MemberRole = "founding_member" | "ambassador" | "moderator";

export interface Profile {
  id?: string;
  display_name: string;
  play_email: string;
  platform: Platform;
  device_model: string;
  country: string;
  state_city?: string;
  credits: number;
  created_at?: string;
}

export interface AppListing {
  id: string;
  owner_id?: string;
  name: string;
  description: string;
  platform: Platform;
  optin_link?: string;
  google_group_link?: string;
  testflight_link?: string;
  focus_areas?: string;
  package_name?: string;
  tester_count: number;
  tester_goal: number;
  created_at: string;
}

export interface Commitment {
  id: string;
  app_id: string;
  user_id?: string;
  started_on: string; // YYYY-MM-DD
}

export interface Checkin {
  id: string;
  commitment_id: string;
  checked_on: string; // YYYY-MM-DD
}

/** A role awarded to a member: founding_member, ambassador or moderator. Permanent once awarded. */
export interface UserRole {
  id: string;
  user_id: string;
  role: MemberRole;
  awarded_at: string;
}

/** Structured feedback a tester leaves on an app they are testing. */
export interface Feedback {
  id: string;
  app_id: string;
  user_id: string;
  body: string;
  created_at: string;
}

/** A report about a listing or a member, feeding the moderation queue. */
export interface Report {
  id: string;
  reporter_id: string;
  target_type: "app" | "member";
  target_id: string;
  reason: string;
  status: "open" | "resolved" | "dismissed";
  created_at: string;
}

/** Reputation numbers computed from commitments, check-ins and feedback. Never hand edited. */
export interface Reputation {
  apps_helped: number;
  commitments_total: number;
  checkin_reliability: number | null; // 0..100
  feedback_given: number;
}
