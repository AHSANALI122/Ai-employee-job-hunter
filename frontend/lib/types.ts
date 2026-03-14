export interface CV {
  id: number;
  file_name: string;
  file_size: number;
  skills: string[];
  experience_years: number;
  education: string;
  summary: string;
  parsed_data: Record<string, any>;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Job {
  id: number;
  title: string;
  company: string;
  location: string;
  job_type: string;
  salary_range?: string;
  description: string;
  linkedin_url: string;
  source: string;
  match_score: number;
  cv_id?: number;
  is_saved: boolean;
  is_applied: boolean;
  application_date?: string;
  metadata: Record<string, any>;
  created_at: string;
}

export interface Alert {
  id: number;
  name: string;
  search_criteria: Record<string, any>;
  frequency: 'hourly' | 'daily' | 'weekly';
  is_active: boolean;
  last_run?: string;
  last_job_count: number;
  notification_email?: string;
  created_at: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface CoverLetter {
  cover_letter: string;
  cv_id: number;
  company?: string;
  job_title?: string;
  generated_at: string;
}
