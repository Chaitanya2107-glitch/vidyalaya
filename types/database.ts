/**
 * Tech Crystals — Database Types
 *
 * Manually maintained to match supabase/migrations/.
 */

export type Role = "teacher" | "student";

export interface Profile {
  id: string;
  email: string;
  password_hash: string;
  full_name: string;
  role: Role;
  created_at: string;
  updated_at: string;
}

export interface Topic {
  id: string;
  teacher_id: string;
  title: string;
  subject: string | null;
  content: string;
  created_at: string;
  updated_at: string;
}

export type PresentationStatus = "generating" | "ready" | "failed";

export interface Presentation {
  id: string;
  topic_id: string;
  title: string;
  status: PresentationStatus;
  gamma_url: string | null;
  gamma_id: string | null;
  gamma_generation_id: string | null;
  error_message: string | null;
  created_at: string;
  updated_at: string;
}

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: {
          id?: string;
          email: string;
          password_hash: string;
          full_name: string;
          role: Role;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          password_hash?: string;
          full_name?: string;
          role?: Role;
          updated_at?: string;
        };
      };
      topics: {
        Row: Topic;
        Insert: {
          id?: string;
          teacher_id: string;
          title: string;
          subject?: string | null;
          content: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          teacher_id?: string;
          title?: string;
          subject?: string | null;
          content?: string;
          updated_at?: string;
        };
      };
      presentations: {
        Row: Presentation;
        Insert: {
          id?: string;
          topic_id: string;
          title: string;
          status?: PresentationStatus;
          gamma_url?: string | null;
          gamma_id?: string | null;
          gamma_generation_id?: string | null;
          error_message?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          topic_id?: string;
          title?: string;
          status?: PresentationStatus;
          gamma_url?: string | null;
          gamma_id?: string | null;
          gamma_generation_id?: string | null;
          error_message?: string | null;
          updated_at?: string;
        };
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
  };
}
