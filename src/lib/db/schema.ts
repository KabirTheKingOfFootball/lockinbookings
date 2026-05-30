export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          phone: string | null;
          email: string | null;
          avatar_url: string | null;
          role: "player" | "parent" | "coach" | "owner" | "admin" | "support";
          city: string | null;
          area: string | null;
          is_junior: boolean;
          guardian_name: string | null;
          guardian_phone: string | null;
          marketing_opt_in: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["profiles"]["Row"]> & { id: string };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Row"]>;
      };
      owners: {
        Row: {
          id: string;
          profile_id: string | null;
          business_name: string;
          contact_name: string;
          phone: string;
          email: string | null;
          gstin: string | null;
          pan_last4: string | null;
          bank_account_last4: string | null;
          status: "pending" | "approved" | "suspended";
          subscription_plan: string;
          platform_commission_bps: number;
          notes: string | null;
          approved_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["owners"]["Row"]> & {
          business_name: string;
          contact_name: string;
          phone: string;
        };
        Update: Partial<Database["public"]["Tables"]["owners"]["Row"]>;
      };
      sports: {
        Row: {
          id: string;
          slug: string;
          name: string;
          icon_name: string | null;
          active: boolean;
          sort_order: number;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["sports"]["Row"]> & { slug: string; name: string };
        Update: Partial<Database["public"]["Tables"]["sports"]["Row"]>;
      };
      venues: {
        Row: {
          id: string;
          owner_id: string;
          slug: string;
          name: string;
          city: string;
          area: string;
          address: string;
          latitude: number | null;
          longitude: number | null;
          location: unknown | null;
          map_url: string | null;
          description: string | null;
          status: "draft" | "pending_review" | "approved" | "rejected" | "suspended";
          verified: boolean;
          featured: boolean;
          rating: number;
          review_count: number;
          owner_response_minutes: number | null;
          emergency_contact: string | null;
          real_photo_required: boolean;
          last_details_verified_at: string | null;
          approved_at: string | null;
          rejected_reason: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["venues"]["Row"]> & {
          owner_id: string;
          slug: string;
          name: string;
          city: string;
          area: string;
          address: string;
        };
        Update: Partial<Database["public"]["Tables"]["venues"]["Row"]>;
      };
      venue_sports: {
        Row: { venue_id: string; sport_id: string };
        Insert: { venue_id: string; sport_id: string };
        Update: Partial<Database["public"]["Tables"]["venue_sports"]["Row"]>;
      };
      venue_amenities: {
        Row: { id: string; venue_id: string; amenity_key: string; label: string; active: boolean };
        Insert: Partial<Database["public"]["Tables"]["venue_amenities"]["Row"]> & {
          venue_id: string;
          amenity_key: string;
          label: string;
        };
        Update: Partial<Database["public"]["Tables"]["venue_amenities"]["Row"]>;
      };
      venue_policies: {
        Row: {
          id: string;
          venue_id: string;
          cancellation_policy: string;
          rain_policy: string;
          lateness_policy: string | null;
          safety_notes: string | null;
          junior_booking_notes: string | null;
          rules: string[];
          version: number;
          active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["venue_policies"]["Row"]> & {
          venue_id: string;
          cancellation_policy: string;
          rain_policy: string;
        };
        Update: Partial<Database["public"]["Tables"]["venue_policies"]["Row"]>;
      };
      media_assets: {
        Row: {
          id: string;
          venue_id: string | null;
          uploaded_by: string | null;
          bucket: string;
          storage_path: string;
          public_url: string | null;
          alt_text: string | null;
          asset_type: string;
          sort_order: number;
          verified_real_photo: boolean;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["media_assets"]["Row"]> & { storage_path: string };
        Update: Partial<Database["public"]["Tables"]["media_assets"]["Row"]>;
      };
      courts: {
        Row: {
          id: string;
          venue_id: string;
          sport_id: string;
          name: string;
          surface_type: string | null;
          indoor_outdoor: "indoor" | "outdoor" | "covered";
          price_per_hour: number;
          active: boolean;
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["courts"]["Row"]> & {
          venue_id: string;
          sport_id: string;
          name: string;
          price_per_hour: number;
        };
        Update: Partial<Database["public"]["Tables"]["courts"]["Row"]>;
      };
      slots: {
        Row: {
          id: string;
          venue_id: string;
          court_id: string;
          starts_at: string;
          ends_at: string;
          price: number;
          status: "available" | "held" | "booked" | "blocked" | "cancelled";
          peak: boolean;
          hold_expires_at: string | null;
          blocked_reason: string | null;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["slots"]["Row"]> & {
          venue_id: string;
          court_id: string;
          starts_at: string;
          ends_at: string;
          price: number;
        };
        Update: Partial<Database["public"]["Tables"]["slots"]["Row"]>;
      };
      bookings: {
        Row: {
          id: string;
          booking_code: string;
          user_id: string | null;
          guest_name: string;
          guest_phone: string;
          venue_id: string;
          court_id: string;
          slot_id: string;
          sport_id: string;
          starts_at: string;
          ends_at: string;
          players_count: number;
          amount: number;
          convenience_fee: number;
          deposit_amount: number;
          platform_commission_bps: number;
          platform_commission_amount: number;
          payment_mode: "deposit" | "full_amount" | "pay_at_venue";
          payment_status: "not_started" | "created" | "pending" | "authorized" | "paid" | "failed" | "refunded" | "partially_refunded";
          booking_status: "draft" | "pending_payment" | "payment_pending" | "confirmed" | "completed" | "cancelled" | "reschedule_requested" | "no_show";
          policy_version: number | null;
          policy_acknowledged_at: string | null;
          venue_confirmation_required: boolean;
          venue_confirmed_at: string | null;
          cancellation_reason: string | null;
          reschedule_requested_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["bookings"]["Row"]> & {
          booking_code: string;
          guest_name: string;
          guest_phone: string;
          venue_id: string;
          court_id: string;
          slot_id: string;
          sport_id: string;
          starts_at: string;
          ends_at: string;
          amount: number;
        };
        Update: Partial<Database["public"]["Tables"]["bookings"]["Row"]>;
      };
      payments: {
        Row: {
          id: string;
          booking_id: string;
          amount: number;
          method: "upi" | "card" | "netbanking" | "wallet" | "cash_at_venue" | "mock" | "razorpay";
          status: "not_started" | "created" | "pending" | "authorized" | "paid" | "failed" | "refunded" | "partially_refunded";
          gateway: string | null;
          gateway_order_id: string | null;
          gateway_payment_id: string | null;
          razorpay_order_id: string | null;
          razorpay_payment_id: string | null;
          razorpay_signature: string | null;
          amount_total: number;
          platform_fee_amount: number;
          venue_share_amount: number;
          currency: string;
          transaction_id: string | null;
          failure_reason: string | null;
          metadata: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["payments"]["Row"]> & { booking_id: string; amount: number };
        Update: Partial<Database["public"]["Tables"]["payments"]["Row"]>;
      };
      reviews: {
        Row: {
          id: string;
          booking_id: string;
          venue_id: string;
          user_id: string | null;
          user_name: string;
          rating: number;
          comment: string | null;
          verified_play: boolean;
          owner_response: string | null;
          owner_responded_at: string | null;
          published: boolean;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["reviews"]["Row"]> & {
          booking_id: string;
          venue_id: string;
          user_name: string;
          rating: number;
        };
        Update: Partial<Database["public"]["Tables"]["reviews"]["Row"]>;
      };
      support_cases: {
        Row: {
          id: string;
          booking_id: string | null;
          user_id: string | null;
          user_name: string;
          phone: string;
          type: string;
          message: string;
          status: "open" | "in_progress" | "waiting_on_user" | "resolved" | "closed";
          assigned_admin_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["support_cases"]["Row"]> & {
          user_name: string;
          phone: string;
          type: string;
          message: string;
        };
        Update: Partial<Database["public"]["Tables"]["support_cases"]["Row"]>;
      };
      admin_controls: {
        Row: {
          id: string;
          entity_type: string;
          entity_id: string;
          action: string;
          status: "pending" | "approved" | "rejected";
          reason: string | null;
          requested_by: string | null;
          reviewed_by: string | null;
          reviewed_at: string | null;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["admin_controls"]["Row"]> & {
          entity_type: string;
          entity_id: string;
          action: string;
        };
        Update: Partial<Database["public"]["Tables"]["admin_controls"]["Row"]>;
      };
      admin_audit_logs: {
        Row: {
          id: string;
          admin_id: string | null;
          action: string;
          entity_type: string;
          entity_id: string | null;
          before_data: Json | null;
          after_data: Json | null;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["admin_audit_logs"]["Row"]> & {
          action: string;
          entity_type: string;
        };
        Update: Partial<Database["public"]["Tables"]["admin_audit_logs"]["Row"]>;
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      user_role: "player" | "parent" | "coach" | "owner" | "admin" | "support";
      owner_status: "pending" | "approved" | "suspended";
      venue_status: "draft" | "pending_review" | "approved" | "rejected" | "suspended";
      indoor_outdoor: "indoor" | "outdoor" | "covered";
      slot_status: "available" | "held" | "booked" | "blocked" | "cancelled";
      booking_status: "draft" | "pending_payment" | "payment_pending" | "confirmed" | "completed" | "cancelled" | "reschedule_requested" | "no_show";
      payment_status: "not_started" | "created" | "pending" | "authorized" | "paid" | "failed" | "refunded" | "partially_refunded";
      payment_mode: "deposit" | "full_amount" | "pay_at_venue";
      payment_method: "upi" | "card" | "netbanking" | "wallet" | "cash_at_venue" | "mock" | "razorpay";
      support_status: "open" | "in_progress" | "waiting_on_user" | "resolved" | "closed";
      admin_action_status: "pending" | "approved" | "rejected";
    };
    CompositeTypes: Record<string, never>;
  };
};
