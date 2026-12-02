export type Platform = "android" | "ios" | "both";

export interface Profile {
  id?: string;
  display_name: string;
  play_email: string;
  platform: Platform;
  device_model: string;
  country: string;
  state_city?: string;
  credits: number;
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
