/**
 * Tech Crystals — Database Types
 *
 * Manually maintained to match supabase/migrations/20240102000000_custom_auth.sql.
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
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
  };
}
