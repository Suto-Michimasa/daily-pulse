/**
 * Supabase Database 型定義
 *
 * 注意: Supabase プロジェクト作成後、以下のコマンドで自動生成に置き換え可能
 * npx supabase gen types typescript --project-id <project-id> > src/types/database.ts
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      fitbit_tokens: {
        Row: {
          id: string;
          user_id: string;
          access_token: string;
          refresh_token: string;
          expires_at: string;
          fitbit_user_id: string | null;
          scope: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string;
          access_token: string;
          refresh_token: string;
          expires_at: string;
          fitbit_user_id?: string | null;
          scope?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          access_token?: string;
          refresh_token?: string;
          expires_at?: string;
          fitbit_user_id?: string | null;
          scope?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      sleep_logs: {
        Row: {
          id: string;
          date: string;
          start_time: string | null;
          end_time: string | null;
          duration_ms: number | null;
          time_in_bed: number | null;
          efficiency: number | null;
          deep_minutes: number | null;
          light_minutes: number | null;
          rem_minutes: number | null;
          wake_minutes: number | null;
          log_type: string | null;
          sleep_type: string | null;
          raw_data: Json | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          date: string;
          start_time?: string | null;
          end_time?: string | null;
          duration_ms?: number | null;
          time_in_bed?: number | null;
          efficiency?: number | null;
          deep_minutes?: number | null;
          light_minutes?: number | null;
          rem_minutes?: number | null;
          wake_minutes?: number | null;
          log_type?: string | null;
          sleep_type?: string | null;
          raw_data?: Json | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          date?: string;
          start_time?: string | null;
          end_time?: string | null;
          duration_ms?: number | null;
          time_in_bed?: number | null;
          efficiency?: number | null;
          deep_minutes?: number | null;
          light_minutes?: number | null;
          rem_minutes?: number | null;
          wake_minutes?: number | null;
          log_type?: string | null;
          sleep_type?: string | null;
          raw_data?: Json | null;
          created_at?: string;
        };
        Relationships: [];
      };
      nutrition_logs: {
        Row: {
          id: string;
          date: string;
          calories: number | null;
          protein: number | null;
          carbs: number | null;
          fat: number | null;
          fiber: number | null;
          sodium: number | null;
          water: number | null;
          calories_goal: number | null;
          raw_data: Json | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          date: string;
          calories?: number | null;
          protein?: number | null;
          carbs?: number | null;
          fat?: number | null;
          fiber?: number | null;
          sodium?: number | null;
          water?: number | null;
          calories_goal?: number | null;
          raw_data?: Json | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          date?: string;
          calories?: number | null;
          protein?: number | null;
          carbs?: number | null;
          fat?: number | null;
          fiber?: number | null;
          sodium?: number | null;
          water?: number | null;
          calories_goal?: number | null;
          raw_data?: Json | null;
          created_at?: string;
        };
        Relationships: [];
      };
      weight_logs: {
        Row: {
          id: string;
          date: string;
          time: string | null;
          weight: number | null;
          bmi: number | null;
          fat_percent: number | null;
          source: string | null;
          log_id: number | null;
          raw_data: Json | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          date: string;
          time?: string | null;
          weight?: number | null;
          bmi?: number | null;
          fat_percent?: number | null;
          source?: string | null;
          log_id?: number | null;
          raw_data?: Json | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          date?: string;
          time?: string | null;
          weight?: number | null;
          bmi?: number | null;
          fat_percent?: number | null;
          source?: string | null;
          log_id?: number | null;
          raw_data?: Json | null;
          created_at?: string;
        };
        Relationships: [];
      };
      activity_logs: {
        Row: {
          id: string;
          date: string;
          activity_id: number | null;
          activity_name: string;
          activity_parent_name: string | null;
          calories: number | null;
          duration_ms: number | null;
          distance: number | null;
          steps: number | null;
          start_time: string | null;
          log_id: number | null;
          raw_data: Json | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          date: string;
          activity_id?: number | null;
          activity_name: string;
          activity_parent_name?: string | null;
          calories?: number | null;
          duration_ms?: number | null;
          distance?: number | null;
          steps?: number | null;
          start_time?: string | null;
          log_id?: number | null;
          raw_data?: Json | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          date?: string;
          activity_id?: number | null;
          activity_name?: string;
          activity_parent_name?: string | null;
          calories?: number | null;
          duration_ms?: number | null;
          distance?: number | null;
          steps?: number | null;
          start_time?: string | null;
          log_id?: number | null;
          raw_data?: Json | null;
          created_at?: string;
        };
        Relationships: [];
      };
      daily_activity_summaries: {
        Row: {
          id: string;
          date: string;
          calories_out: number | null;
          calories_bmr: number | null;
          activity_calories: number | null;
          steps: number | null;
          floors: number | null;
          elevation: number | null;
          sedentary_minutes: number | null;
          lightly_active_minutes: number | null;
          fairly_active_minutes: number | null;
          very_active_minutes: number | null;
          raw_data: Json | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          date: string;
          calories_out?: number | null;
          calories_bmr?: number | null;
          activity_calories?: number | null;
          steps?: number | null;
          floors?: number | null;
          elevation?: number | null;
          sedentary_minutes?: number | null;
          lightly_active_minutes?: number | null;
          fairly_active_minutes?: number | null;
          very_active_minutes?: number | null;
          raw_data?: Json | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          date?: string;
          calories_out?: number | null;
          calories_bmr?: number | null;
          activity_calories?: number | null;
          steps?: number | null;
          floors?: number | null;
          elevation?: number | null;
          sedentary_minutes?: number | null;
          lightly_active_minutes?: number | null;
          fairly_active_minutes?: number | null;
          very_active_minutes?: number | null;
          raw_data?: Json | null;
          created_at?: string;
        };
        Relationships: [];
      };
      daily_summaries: {
        Row: {
          id: string;
          date: string;
          sleep_rating: string | null;
          nutrition_rating: string | null;
          ai_comment: string | null;
          notified_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          date: string;
          sleep_rating?: string | null;
          nutrition_rating?: string | null;
          ai_comment?: string | null;
          notified_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          date?: string;
          sleep_rating?: string | null;
          nutrition_rating?: string | null;
          ai_comment?: string | null;
          notified_at?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

// 便利な型エイリアス
export type Tables<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Row"];
export type InsertTables<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Insert"];
export type UpdateTables<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Update"];
