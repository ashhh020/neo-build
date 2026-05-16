export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      appointments: {
        Row: {
          assessment_id: string | null
          calendly_event_uri: string | null
          calendly_invitee_uri: string | null
          created_at: string
          doctor_id: string | null
          id: string
          patient_id: string | null
          scheduled_at: string | null
          status: string
        }
        Insert: {
          assessment_id?: string | null
          calendly_event_uri?: string | null
          calendly_invitee_uri?: string | null
          created_at?: string
          doctor_id?: string | null
          id?: string
          patient_id?: string | null
          scheduled_at?: string | null
          status?: string
        }
        Update: {
          assessment_id?: string | null
          calendly_event_uri?: string | null
          calendly_invitee_uri?: string | null
          created_at?: string
          doctor_id?: string | null
          id?: string
          patient_id?: string | null
          scheduled_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "appointments_assessment_id_fkey"
            columns: ["assessment_id"]
            isOneToOne: false
            referencedRelation: "assessments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      assessments: {
        Row: {
          chief_complaint: string | null
          constitution: string | null
          created_at: string
          id: string
          language: string | null
          lifestyle_notes: string | null
          messages: Json | null
          modalities: string | null
          patient_id: string
          raw_json: string | null
          status: string | null
          structured_summary: string | null
          summary: string
        }
        Insert: {
          chief_complaint?: string | null
          constitution?: string | null
          created_at?: string
          id?: string
          language?: string | null
          lifestyle_notes?: string | null
          messages?: Json | null
          modalities?: string | null
          patient_id: string
          raw_json?: string | null
          status?: string | null
          structured_summary?: string | null
          summary?: string
        }
        Update: {
          chief_complaint?: string | null
          constitution?: string | null
          created_at?: string
          id?: string
          language?: string | null
          lifestyle_notes?: string | null
          messages?: Json | null
          modalities?: string | null
          patient_id?: string
          raw_json?: string | null
          status?: string | null
          structured_summary?: string | null
          summary?: string
        }
        Relationships: [
          {
            foreignKeyName: "assessments_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      care_plans: {
        Row: {
          ai_draft: Json | null
          appointment_id: string
          approved_at: string | null
          created_at: string | null
          diet_plan: Json | null
          doctor_id: string
          follow_up_instructions: string | null
          id: string
          lifestyle_recommendations: string[] | null
          patient_id: string
          precautions: string[] | null
          remedy_notes: string | null
          status: string
        }
        Insert: {
          ai_draft?: Json | null
          appointment_id: string
          approved_at?: string | null
          created_at?: string | null
          diet_plan?: Json | null
          doctor_id: string
          follow_up_instructions?: string | null
          id?: string
          lifestyle_recommendations?: string[] | null
          patient_id: string
          precautions?: string[] | null
          remedy_notes?: string | null
          status?: string
        }
        Update: {
          ai_draft?: Json | null
          appointment_id?: string
          approved_at?: string | null
          created_at?: string | null
          diet_plan?: Json | null
          doctor_id?: string
          follow_up_instructions?: string | null
          id?: string
          lifestyle_recommendations?: string[] | null
          patient_id?: string
          precautions?: string[] | null
          remedy_notes?: string | null
          status?: string
        }
        Relationships: []
      }
      consultation_notes: {
        Row: {
          additional_notes: string | null
          appointment_id: string
          chief_observations: string
          created_at: string | null
          doctor_id: string
          follow_up_date: string | null
          follow_up_required: boolean | null
          id: string
          patient_id: string
          precautions: string
          treatment_approach: string
        }
        Insert: {
          additional_notes?: string | null
          appointment_id: string
          chief_observations: string
          created_at?: string | null
          doctor_id: string
          follow_up_date?: string | null
          follow_up_required?: boolean | null
          id?: string
          patient_id: string
          precautions: string
          treatment_approach: string
        }
        Update: {
          additional_notes?: string | null
          appointment_id?: string
          chief_observations?: string
          created_at?: string | null
          doctor_id?: string
          follow_up_date?: string | null
          follow_up_required?: boolean | null
          id?: string
          patient_id?: string
          precautions?: string
          treatment_approach?: string
        }
        Relationships: []
      }
      diet_tracking: {
        Row: {
          care_plan_id: string
          completed: boolean | null
          date: string
          id: string
          item: string
          meal_slot: string
          patient_id: string
        }
        Insert: {
          care_plan_id: string
          completed?: boolean | null
          date: string
          id?: string
          item: string
          meal_slot: string
          patient_id: string
        }
        Update: {
          care_plan_id?: string
          completed?: boolean | null
          date?: string
          id?: string
          item?: string
          meal_slot?: string
          patient_id?: string
        }
        Relationships: []
      }
      doctor_profiles: {
        Row: {
          bio: string | null
          calendly_url: string | null
          consultation_fee: number | null
          created_at: string | null
          id: string
          languages: string[] | null
          license_doc_url: string | null
          license_number: string | null
          rejection_reason: string | null
          specialties: string[] | null
          user_id: string
          verification_status: string
          years_experience: number | null
        }
        Insert: {
          bio?: string | null
          calendly_url?: string | null
          consultation_fee?: number | null
          created_at?: string | null
          id?: string
          languages?: string[] | null
          license_doc_url?: string | null
          license_number?: string | null
          rejection_reason?: string | null
          specialties?: string[] | null
          user_id: string
          verification_status?: string
          years_experience?: number | null
        }
        Update: {
          bio?: string | null
          calendly_url?: string | null
          consultation_fee?: number | null
          created_at?: string | null
          id?: string
          languages?: string[] | null
          license_doc_url?: string | null
          license_number?: string | null
          rejection_reason?: string | null
          specialties?: string[] | null
          user_id?: string
          verification_status?: string
          years_experience?: number | null
        }
        Relationships: []
      }
      follow_ups: {
        Row: {
          calendly_event_uri: string | null
          created_at: string | null
          doctor_id: string
          id: string
          parent_appointment_id: string
          patient_id: string
          scheduled_at: string | null
          status: string
        }
        Insert: {
          calendly_event_uri?: string | null
          created_at?: string | null
          doctor_id: string
          id?: string
          parent_appointment_id: string
          patient_id: string
          scheduled_at?: string | null
          status?: string
        }
        Update: {
          calendly_event_uri?: string | null
          created_at?: string | null
          doctor_id?: string
          id?: string
          parent_appointment_id?: string
          patient_id?: string
          scheduled_at?: string | null
          status?: string
        }
        Relationships: []
      }
      patient_profiles: {
        Row: {
          dob: string | null
          gender: string | null
          id: string
          language: string | null
          location: string | null
          phone: string | null
          user_id: string
        }
        Insert: {
          dob?: string | null
          gender?: string | null
          id?: string
          language?: string | null
          location?: string | null
          phone?: string | null
          user_id: string
        }
        Update: {
          dob?: string | null
          gender?: string | null
          id?: string
          language?: string | null
          location?: string | null
          phone?: string | null
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          onboarding_completed: boolean
          role: string
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id: string
          onboarding_completed?: boolean
          role?: string
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          onboarding_completed?: boolean
          role?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}
