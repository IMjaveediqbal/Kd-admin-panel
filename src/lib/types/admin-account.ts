export type AdminAccountSummary = {
  id: string;
  email: string | null;
  username: string | null;
  display_name: string | null;
  role: string;
  contributor_level: number;
  status: string;
  mfa_enabled: boolean;
  created_at: string;
};
