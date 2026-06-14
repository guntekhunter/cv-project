export interface Biodata {
  id: number;
  cv_id: number;
  name: string;
  job_title?: string;
  professional_summary?: string;
  no_hp?: string;
  myemail?: string;
  address?: string;
  photo?: string | null;
}

export interface SocialMedia {
  id: number | string;
  personal_data_id: number;
  name: string;
  link_or_number: string;
  order_index: number;
}

export interface Job {
  id: number | string;
  cv_id: number;
  company_name: string;
  company_address?: string;
  job_type?: string;
  job_name?: string;
  company_description?: string;
  responsibility?: string;
  start_date: string;
  end_date: string;
  order_index: number;
}

export interface Education {
  id: number | string;
  cv_id: number;
  school_name: string;
  school_address?: string;
  education_type: string;
  major?: string;
  ipk?: number | string;
  start_date: string;
  end_date: string;
  achievements?: string;
  activities?: string;
  order_index: number;
}

export interface Organisation {
  id: number | string;
  cv_id: number;
  organisation_name: string;
  division?: string;
  address?: string;
  responsibility?: string;
  start_date: string;
  end_date: string;
  order_index: number;
}

export interface OtherSkill {
  id: number | string;
  cv_id: number;
  name: string;
  type: "hard_skills" | "soft_skills" | "certificate" | "hoby";
  year?: string;
  profider?: string;
}

export interface CustomSectionItem {
  id: number | string;
  title: string;
  subtitle?: string;
  description?: string;
  start_date?: string;
  end_date?: string;
  details?: string;
}

export interface CVData {
  biodata: Biodata | null;
  socialMedias: SocialMedia[];
  others: OtherSkill[];
  jobs: Job[];
  educationHistory: Education[];
  organisations: Organisation[];
  image?: string | null;
  customSections?: Record<string, CustomSectionItem[]>;
}
