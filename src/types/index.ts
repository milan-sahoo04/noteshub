export interface User {
  id: string;
  email?: string;
  user_metadata?: {
    full_name?: string;
  };
}

export interface Note {
  id: string;
  title: string;
  description: string | null;
  subject: string;
  course: string | null;
  tags: string[];
  file_url: string;
  file_name: string;
  file_size: number | null;
  file_type: string | null;
  uploaded_by: string;
  is_public: boolean;
  views: number;
  downloads: number;
  created_at: string;
  updated_at: string;
  uploader_name?: string;
  average_rating?: number;
  storage_path?: string | null;
}
