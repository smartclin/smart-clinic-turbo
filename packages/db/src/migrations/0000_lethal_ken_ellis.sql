CREATE TYPE "public"."appointment_status" AS ENUM('scheduled', 'confirmed', 'in_progress', 'completed', 'cancelled', 'no_show');--> statement-breakpoint
CREATE TYPE "public"."billing_status" AS ENUM('pending', 'paid', 'partially_paid', 'cancelled', 'refunded');--> statement-breakpoint
CREATE TYPE "public"."contact_preference" AS ENUM('phone', 'email', 'sms', 'whatsapp');--> statement-breakpoint
CREATE TYPE "public"."immunization_status" AS ENUM('administered', 'scheduled', 'missed', 'contraindicated', 'not_due');--> statement-breakpoint
CREATE TYPE "public"."patient_sex" AS ENUM('male', 'female');--> statement-breakpoint
CREATE TYPE "public"."prescription_status" AS ENUM('active', 'completed', 'cancelled', 'expired');--> statement-breakpoint
CREATE TYPE "public"."relationship" AS ENUM('mother', 'father', 'grandparent', 'guardian', 'sibling', 'other');--> statement-breakpoint
CREATE TYPE "public"."vital_status" AS ENUM('normal', 'elevated', 'critical');--> statement-breakpoint
CREATE TABLE "account" (
	"id" text PRIMARY KEY NOT NULL,
	"account_id" text NOT NULL,
	"provider_id" text NOT NULL,
	"user_id" text NOT NULL,
	"access_token" text,
	"refresh_token" text,
	"id_token" text,
	"access_token_expires_at" timestamp,
	"refresh_token_expires_at" timestamp,
	"scope" text,
	"password" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp NOT NULL
);
--> statement-breakpoint
CREATE TABLE "session" (
	"id" text PRIMARY KEY NOT NULL,
	"expires_at" timestamp NOT NULL,
	"token" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp NOT NULL,
	"ip_address" text,
	"user_agent" text,
	"user_id" text NOT NULL,
	"impersonated_by" text,
	CONSTRAINT "session_token_unique" UNIQUE("token")
);
--> statement-breakpoint
CREATE TABLE "user" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"email_verified" boolean DEFAULT false NOT NULL,
	"image" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"role" text,
	"banned" boolean DEFAULT false,
	"ban_reason" text,
	"ban_expires" timestamp,
	"password" text NOT NULL,
	"is_admin_user" boolean,
	"clinic_id" text,
	"clinic_name" text,
	CONSTRAINT "user_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "verification" (
	"id" text PRIMARY KEY NOT NULL,
	"identifier" text NOT NULL,
	"value" text NOT NULL,
	"expires_at" timestamp NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "appointments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"date" timestamp NOT NULL,
	"appointment_price_in_cents" integer NOT NULL,
	"clinic_id" uuid NOT NULL,
	"patient_id" uuid NOT NULL,
	"doctor_id" uuid NOT NULL,
	"duration_minutes" integer DEFAULT 30,
	"status" "appointment_status" DEFAULT 'scheduled',
	"type" text NOT NULL,
	"reason" text,
	"notes" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "billing_transactions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"clinic_id" uuid NOT NULL,
	"patient_id" uuid NOT NULL,
	"appointment_id" uuid,
	"invoice_number" text NOT NULL,
	"amount_cents" integer NOT NULL,
	"tax_cents" integer DEFAULT 0,
	"discount_cents" integer DEFAULT 0,
	"total_cents" integer NOT NULL,
	"paid_cents" integer DEFAULT 0,
	"balance_cents" integer NOT NULL,
	"status" "billing_status" DEFAULT 'pending',
	"date" timestamp with time zone NOT NULL,
	"due_date" timestamp with time zone,
	"paid_at" timestamp with time zone,
	"payment_method" text,
	"payment_reference" text,
	"description" text,
	"service_codes" text[],
	"diagnosis_codes" text[],
	"insurance_provider_id" text,
	"insurance_claim_id" text,
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now(),
	"updated_at" timestamp with time zone DEFAULT now(),
	CONSTRAINT "billing_transactions_clinic_id_invoice_number_unique" UNIQUE("clinic_id","invoice_number")
);
--> statement-breakpoint
CREATE TABLE "clinics" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"address" text,
	"phone" text,
	"email" text,
	"timezone" text DEFAULT 'UTC',
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "doctors" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"clinic_id" uuid NOT NULL,
	"name" text NOT NULL,
	"user_id" text,
	"is_active" boolean DEFAULT true,
	"email" text NOT NULL,
	"phone" text,
	"license_number" text,
	"avatar_image_url" text,
	"available_from_week_day" integer NOT NULL,
	"available_to_week_day" integer NOT NULL,
	"available_from_time" time NOT NULL,
	"available_to_time" time NOT NULL,
	"specialty" text NOT NULL,
	"appointment_price_in_cents" integer NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "doctors_clinic_id_email_unique" UNIQUE("clinic_id","email")
);
--> statement-breakpoint
CREATE TABLE "expense" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"expense_subcategory_id" uuid NOT NULL,
	"amount" real NOT NULL,
	"date" timestamp NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp NOT NULL
);
--> statement-breakpoint
CREATE TABLE "expense_category" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"name" text NOT NULL,
	"color" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp NOT NULL
);
--> statement-breakpoint
CREATE TABLE "expense_subcategory" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"expense_category_id" uuid NOT NULL,
	"name" text NOT NULL,
	"color" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp NOT NULL
);
--> statement-breakpoint
CREATE TABLE "growth_records" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"clinic_id" uuid NOT NULL,
	"patient_id" uuid NOT NULL,
	"date_recorded" timestamp with time zone NOT NULL,
	"patient_age_months" real,
	"age_in_days" real,
	"height_cm" real,
	"weight_kg" real,
	"head_circumference_cm" real,
	"height_percentile" real,
	"weight_percentile" real,
	"head_circumference_percentile" real,
	"bmi_percentile" real,
	"height_z_score" real,
	"weight_z_score" real,
	"bmi_z_score" real,
	"height_velocity_cm_per_year" real,
	"weight_velocity_kg_per_year" real,
	"growth_status" text,
	"notes" text,
	"recorded_by" text,
	"created_at" timestamp with time zone DEFAULT now(),
	"updated_at" timestamp with time zone DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "immunizations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"clinic_id" uuid NOT NULL,
	"patient_id" uuid NOT NULL,
	"vaccine_name" text NOT NULL,
	"vaccine_code" text,
	"manufacturer" text,
	"lot_number" text,
	"date_administered" timestamp with time zone NOT NULL,
	"administering_doctor_id" uuid,
	"status" "immunization_status" DEFAULT 'administered',
	"next_due_date" timestamp with time zone,
	"dose_number" integer,
	"total_doses" integer,
	"route" text,
	"site" text,
	"adverse_reactions" text,
	"notes" text,
	"attachment_url" text,
	"created_at" timestamp with time zone DEFAULT now(),
	"updated_at" timestamp with time zone DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "medical_records" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"patient_id" uuid NOT NULL,
	"appointment_id" uuid,
	"doctor_id" uuid NOT NULL,
	"clinic_id" uuid NOT NULL,
	"diagnosis" text NOT NULL,
	"symptoms" text,
	"treatment" text,
	"medications" text,
	"encounter_date" timestamp with time zone NOT NULL,
	"subjective" text,
	"objective" text,
	"assessment" text,
	"plan" text,
	"notes" text,
	"attachments" text,
	"follow_up_date" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "patients" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text,
	"clinic_id" uuid NOT NULL,
	"first_name" text NOT NULL,
	"last_name" text NOT NULL,
	"email" text,
	"phone" text,
	"address" text,
	"date_of_birth" timestamp,
	"image" text,
	"blood_type" text,
	"allergies" text,
	"chronic_conditions" text,
	"emergency_contact_name" text,
	"emergency_contact_phone" text,
	"notes" text,
	"is_active" boolean DEFAULT true,
	"phone_number" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"gender" "patient_sex" NOT NULL,
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "patients_clinic_id_mrn_unique" UNIQUE("clinic_id","id"),
	CONSTRAINT "patients_clinic_id_email_unique" UNIQUE("clinic_id","email")
);
--> statement-breakpoint
CREATE TABLE "patient_guardians" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"patient_id" uuid NOT NULL,
	"first_name" text NOT NULL,
	"last_name" text NOT NULL,
	"relationship" "relationship" NOT NULL,
	"phone_number" text NOT NULL,
	"email" text,
	"address" text,
	"is_primary" boolean DEFAULT false,
	"contact_preference" "contact_preference" DEFAULT 'phone',
	"can_pick_up_child" boolean DEFAULT true,
	"emergency_contact" boolean DEFAULT false,
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now(),
	"updated_at" timestamp with time zone DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "prescriptions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"clinic_id" uuid NOT NULL,
	"patient_id" uuid NOT NULL,
	"doctor_id" uuid NOT NULL,
	"medical_record_id" uuid,
	"medication_name" text NOT NULL,
	"generic_name" text,
	"medication_code" text,
	"dosage" text NOT NULL,
	"frequency" text NOT NULL,
	"route" text,
	"duration_days" integer,
	"quantity" text,
	"refills" integer DEFAULT 0,
	"instructions" text,
	"special_instructions" text,
	"date_prescribed" timestamp with time zone NOT NULL,
	"start_date" timestamp with time zone,
	"end_date" timestamp with time zone,
	"status" "prescription_status" DEFAULT 'active',
	"is_controlled_substance" boolean DEFAULT false,
	"warnings" text,
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now(),
	"updated_at" timestamp with time zone DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "users_to_clinics" (
	"user_id" text NOT NULL,
	"clinic_id" uuid NOT NULL,
	"role" text NOT NULL,
	"permissions" text[],
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "users_to_clinics_user_id_clinic_id_pk" PRIMARY KEY("user_id","clinic_id")
);
--> statement-breakpoint
CREATE TABLE "vitals_records" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"clinic_id" uuid NOT NULL,
	"patient_id" uuid NOT NULL,
	"medical_record_id" uuid,
	"appointment_id" uuid,
	"doctor_id" uuid,
	"recorded_at" timestamp with time zone NOT NULL,
	"height_cm" real,
	"weight_kg" real,
	"head_circumference_cm" real,
	"temperature_c" real,
	"heart_rate_bpm" integer,
	"respiratory_rate_bpm" integer,
	"oxygen_saturation" integer,
	"systolic_bp" integer,
	"diastolic_bp" integer,
	"height_percentile" real,
	"weight_percentile" real,
	"head_circumference_percentile" real,
	"bmi_percentile" real,
	"temperature_status" "vital_status",
	"heart_rate_status" "vital_status",
	"respiratory_status" "vital_status",
	"notes" text,
	"recorded_by" text,
	"created_at" timestamp with time zone DEFAULT now(),
	"updated_at" timestamp with time zone DEFAULT now()
);
--> statement-breakpoint
ALTER TABLE "account" ADD CONSTRAINT "account_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "session" ADD CONSTRAINT "session_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "appointments" ADD CONSTRAINT "appointments_clinic_id_clinics_id_fk" FOREIGN KEY ("clinic_id") REFERENCES "public"."clinics"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "appointments" ADD CONSTRAINT "appointments_patient_id_patients_id_fk" FOREIGN KEY ("patient_id") REFERENCES "public"."patients"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "appointments" ADD CONSTRAINT "appointments_doctor_id_doctors_id_fk" FOREIGN KEY ("doctor_id") REFERENCES "public"."doctors"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "billing_transactions" ADD CONSTRAINT "billing_transactions_clinic_id_clinics_id_fk" FOREIGN KEY ("clinic_id") REFERENCES "public"."clinics"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "billing_transactions" ADD CONSTRAINT "billing_transactions_patient_id_patients_id_fk" FOREIGN KEY ("patient_id") REFERENCES "public"."patients"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "billing_transactions" ADD CONSTRAINT "billing_transactions_appointment_id_appointments_id_fk" FOREIGN KEY ("appointment_id") REFERENCES "public"."appointments"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "doctors" ADD CONSTRAINT "doctors_clinic_id_clinics_id_fk" FOREIGN KEY ("clinic_id") REFERENCES "public"."clinics"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "doctors" ADD CONSTRAINT "doctors_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "expense" ADD CONSTRAINT "expense_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "expense" ADD CONSTRAINT "expense_expense_subcategory_id_expense_subcategory_id_fk" FOREIGN KEY ("expense_subcategory_id") REFERENCES "public"."expense_subcategory"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "expense_category" ADD CONSTRAINT "expense_category_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "expense_subcategory" ADD CONSTRAINT "expense_subcategory_expense_category_id_expense_category_id_fk" FOREIGN KEY ("expense_category_id") REFERENCES "public"."expense_category"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "growth_records" ADD CONSTRAINT "growth_records_clinic_id_clinics_id_fk" FOREIGN KEY ("clinic_id") REFERENCES "public"."clinics"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "growth_records" ADD CONSTRAINT "growth_records_patient_id_patients_id_fk" FOREIGN KEY ("patient_id") REFERENCES "public"."patients"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "immunizations" ADD CONSTRAINT "immunizations_clinic_id_clinics_id_fk" FOREIGN KEY ("clinic_id") REFERENCES "public"."clinics"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "immunizations" ADD CONSTRAINT "immunizations_patient_id_patients_id_fk" FOREIGN KEY ("patient_id") REFERENCES "public"."patients"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "immunizations" ADD CONSTRAINT "immunizations_administering_doctor_id_doctors_id_fk" FOREIGN KEY ("administering_doctor_id") REFERENCES "public"."doctors"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "medical_records" ADD CONSTRAINT "medical_records_patient_id_patients_id_fk" FOREIGN KEY ("patient_id") REFERENCES "public"."patients"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "medical_records" ADD CONSTRAINT "medical_records_appointment_id_appointments_id_fk" FOREIGN KEY ("appointment_id") REFERENCES "public"."appointments"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "medical_records" ADD CONSTRAINT "medical_records_doctor_id_doctors_id_fk" FOREIGN KEY ("doctor_id") REFERENCES "public"."doctors"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "medical_records" ADD CONSTRAINT "medical_records_clinic_id_clinics_id_fk" FOREIGN KEY ("clinic_id") REFERENCES "public"."clinics"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "patients" ADD CONSTRAINT "patients_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "patients" ADD CONSTRAINT "patients_clinic_id_clinics_id_fk" FOREIGN KEY ("clinic_id") REFERENCES "public"."clinics"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "patient_guardians" ADD CONSTRAINT "patient_guardians_patient_id_patients_id_fk" FOREIGN KEY ("patient_id") REFERENCES "public"."patients"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "prescriptions" ADD CONSTRAINT "prescriptions_clinic_id_clinics_id_fk" FOREIGN KEY ("clinic_id") REFERENCES "public"."clinics"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "prescriptions" ADD CONSTRAINT "prescriptions_patient_id_patients_id_fk" FOREIGN KEY ("patient_id") REFERENCES "public"."patients"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "prescriptions" ADD CONSTRAINT "prescriptions_doctor_id_doctors_id_fk" FOREIGN KEY ("doctor_id") REFERENCES "public"."doctors"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "prescriptions" ADD CONSTRAINT "prescriptions_medical_record_id_medical_records_id_fk" FOREIGN KEY ("medical_record_id") REFERENCES "public"."medical_records"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "users_to_clinics" ADD CONSTRAINT "users_to_clinics_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "users_to_clinics" ADD CONSTRAINT "users_to_clinics_clinic_id_clinics_id_fk" FOREIGN KEY ("clinic_id") REFERENCES "public"."clinics"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vitals_records" ADD CONSTRAINT "vitals_records_clinic_id_clinics_id_fk" FOREIGN KEY ("clinic_id") REFERENCES "public"."clinics"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vitals_records" ADD CONSTRAINT "vitals_records_patient_id_patients_id_fk" FOREIGN KEY ("patient_id") REFERENCES "public"."patients"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vitals_records" ADD CONSTRAINT "vitals_records_medical_record_id_medical_records_id_fk" FOREIGN KEY ("medical_record_id") REFERENCES "public"."medical_records"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vitals_records" ADD CONSTRAINT "vitals_records_appointment_id_appointments_id_fk" FOREIGN KEY ("appointment_id") REFERENCES "public"."appointments"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vitals_records" ADD CONSTRAINT "vitals_records_doctor_id_doctors_id_fk" FOREIGN KEY ("doctor_id") REFERENCES "public"."doctors"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "account_userId_idx" ON "account" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "session_userId_idx" ON "session" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "verification_identifier_idx" ON "verification" USING btree ("identifier");--> statement-breakpoint
CREATE INDEX "appointments_clinic_id_idx" ON "appointments" USING btree ("clinic_id");--> statement-breakpoint
CREATE INDEX "appointments_clinic_id_date_idx" ON "appointments" USING btree ("clinic_id","date");--> statement-breakpoint
CREATE INDEX "appointments_patient_id_date_idx" ON "appointments" USING btree ("patient_id","date");--> statement-breakpoint
CREATE INDEX "appointments_doctor_id_date_idx" ON "appointments" USING btree ("doctor_id","date");--> statement-breakpoint
CREATE INDEX "appointments_status_idx" ON "appointments" USING btree ("status");--> statement-breakpoint
CREATE INDEX "billing_transactions_clinic_id_date_idx" ON "billing_transactions" USING btree ("clinic_id","date" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "billing_transactions_patient_id_idx" ON "billing_transactions" USING btree ("patient_id");--> statement-breakpoint
CREATE INDEX "billing_transactions_clinic_id_status_idx" ON "billing_transactions" USING btree ("clinic_id","status");--> statement-breakpoint
CREATE INDEX "billing_transactions_appointment_id_idx" ON "billing_transactions" USING btree ("appointment_id");--> statement-breakpoint
CREATE INDEX "billing_transactions_date_status_idx" ON "billing_transactions" USING btree ("date","status");--> statement-breakpoint
CREATE INDEX "clinics_name_idx" ON "clinics" USING btree ("name");--> statement-breakpoint
CREATE INDEX "clinics_email_idx" ON "clinics" USING btree ("email");--> statement-breakpoint
CREATE INDEX "doctors_clinic_id_idx" ON "doctors" USING btree ("clinic_id");--> statement-breakpoint
CREATE INDEX "doctors_clinic_id_name_idx" ON "doctors" USING btree ("clinic_id","name");--> statement-breakpoint
CREATE INDEX "growth_records_patient_id_date_recorded_idx" ON "growth_records" USING btree ("patient_id","date_recorded" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "growth_records_clinic_id_idx" ON "growth_records" USING btree ("clinic_id");--> statement-breakpoint
CREATE INDEX "growth_records_patient_age_months_idx" ON "growth_records" USING btree ("patient_age_months");--> statement-breakpoint
CREATE INDEX "growth_records_percentile_idx" ON "growth_records" USING btree ("height_percentile","weight_percentile");--> statement-breakpoint
CREATE INDEX "immunizations_patient_id_idx" ON "immunizations" USING btree ("patient_id");--> statement-breakpoint
CREATE INDEX "immunizations_patient_id_vaccine_name_idx" ON "immunizations" USING btree ("patient_id","vaccine_name");--> statement-breakpoint
CREATE INDEX "immunizations_clinic_id_idx" ON "immunizations" USING btree ("clinic_id");--> statement-breakpoint
CREATE INDEX "immunizations_next_due_date_idx" ON "immunizations" USING btree ("next_due_date");--> statement-breakpoint
CREATE INDEX "immunizations_status_idx" ON "immunizations" USING btree ("status");--> statement-breakpoint
CREATE INDEX "medical_records_clinic_id_idx" ON "medical_records" USING btree ("clinic_id");--> statement-breakpoint
CREATE INDEX "medical_records_patient_id_date_idx" ON "medical_records" USING btree ("patient_id","encounter_date");--> statement-breakpoint
CREATE INDEX "medical_records_appointment_id_idx" ON "medical_records" USING btree ("appointment_id");--> statement-breakpoint
CREATE INDEX "medical_records_doctor_id_idx" ON "medical_records" USING btree ("doctor_id");--> statement-breakpoint
CREATE INDEX "patients_clinic_id_idx" ON "patients" USING btree ("clinic_id");--> statement-breakpoint
CREATE INDEX "patients_clinic_id_search_idx" ON "patients" USING btree ("clinic_id","last_name","first_name","id");--> statement-breakpoint
CREATE INDEX "patients_date_of_birth_idx" ON "patients" USING btree ("date_of_birth");--> statement-breakpoint
CREATE INDEX "patient_guardians_patient_id_idx" ON "patient_guardians" USING btree ("patient_id");--> statement-breakpoint
CREATE INDEX "patient_guardians_patient_id_primary_idx" ON "patient_guardians" USING btree ("patient_id","is_primary");--> statement-breakpoint
CREATE INDEX "patient_guardians_relationship_idx" ON "patient_guardians" USING btree ("relationship");--> statement-breakpoint
CREATE INDEX "prescriptions_patient_id_date_prescribed_idx" ON "prescriptions" USING btree ("patient_id","date_prescribed" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "prescriptions_clinic_id_idx" ON "prescriptions" USING btree ("clinic_id");--> statement-breakpoint
CREATE INDEX "prescriptions_doctor_id_idx" ON "prescriptions" USING btree ("doctor_id");--> statement-breakpoint
CREATE INDEX "prescriptions_status_idx" ON "prescriptions" USING btree ("status");--> statement-breakpoint
CREATE INDEX "prescriptions_medical_record_id_idx" ON "prescriptions" USING btree ("medical_record_id");--> statement-breakpoint
CREATE INDEX "users_to_clinics_clinic_id_idx" ON "users_to_clinics" USING btree ("clinic_id");--> statement-breakpoint
CREATE INDEX "users_to_clinics_user_id_idx" ON "users_to_clinics" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "vitals_records_patient_id_recorded_at_idx" ON "vitals_records" USING btree ("patient_id","recorded_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "vitals_records_clinic_id_idx" ON "vitals_records" USING btree ("clinic_id");--> statement-breakpoint
CREATE INDEX "vitals_records_appointment_id_idx" ON "vitals_records" USING btree ("appointment_id");--> statement-breakpoint
CREATE INDEX "vitals_records_medical_record_id_idx" ON "vitals_records" USING btree ("medical_record_id");
