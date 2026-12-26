export type Job = {
  id: string;
  slug: string;
  title: string;
  company: string | null;
  location: string | null;
  description: string | null;
  condition?: string | null;
  employment_type: string | null;
  salary_min: number | null;
  salary_max: number | null;
  currency: string | null;
  application_url: string;
  is_active: boolean;
  published_at: string | null;
  expires_at: string | null;
};
