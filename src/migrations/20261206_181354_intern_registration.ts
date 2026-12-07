import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_intern_applicants_status" AS ENUM('baru', 'interview', 'diterima', 'ditolak');
  CREATE TABLE "intern_applicants" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"status" "enum_intern_applicants_status" DEFAULT 'baru' NOT NULL,
  	"batch_id" integer NOT NULL,
  	"member_name" varchar,
  	"promote" boolean DEFAULT false,
  	"promoted_at" timestamp(3) with time zone,
  	"full_name" varchar NOT NULL,
  	"school" varchar NOT NULL,
  	"email" varchar NOT NULL,
  	"whatsapp" varchar NOT NULL,
  	"interest" varchar NOT NULL,
  	"portfolio" varchar,
  	"cv_id" integer NOT NULL,
  	"reason" varchar NOT NULL,
  	"consent_at" timestamp(3) with time zone NOT NULL,
  	"ip_hash" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "intern_cvs" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric
  );
  
  CREATE TABLE "home_team_recruit_interests" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL
  );
  
  ALTER TABLE "intern_batches" ADD COLUMN "registration_open" boolean DEFAULT false;
  ALTER TABLE "intern_batches" ADD COLUMN "registration_deadline" timestamp(3) with time zone;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "intern_applicants_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "intern_cvs_id" integer;
  ALTER TABLE "home" ADD COLUMN "team_recruit_tag" varchar DEFAULT 'PENDAFTARAN DIBUKA' NOT NULL;
  ALTER TABLE "home" ADD COLUMN "team_recruit_title" varchar DEFAULT 'Daftar Batch Berikutnya' NOT NULL;
  ALTER TABLE "home" ADD COLUMN "team_recruit_body" varchar DEFAULT 'Mau ikut party berikutnya? Daftar sebelum batas waktu, tim kami akan menghubungi kandidat terpilih.' NOT NULL;
  ALTER TABLE "home" ADD COLUMN "team_recruit_start_label" varchar DEFAULT 'Mulai' NOT NULL;
  ALTER TABLE "home" ADD COLUMN "team_recruit_deadline_label" varchar DEFAULT 'Batas daftar' NOT NULL;
  ALTER TABLE "home" ADD COLUMN "team_recruit_apply_label" varchar DEFAULT '▶ Daftar' NOT NULL;
  ALTER TABLE "home" ADD COLUMN "team_recruit_close_label" varchar DEFAULT 'Tutup form' NOT NULL;
  ALTER TABLE "home" ADD COLUMN "team_recruit_full_name_label" varchar DEFAULT 'Nama lengkap' NOT NULL;
  ALTER TABLE "home" ADD COLUMN "team_recruit_email_label" varchar DEFAULT 'Email' NOT NULL;
  ALTER TABLE "home" ADD COLUMN "team_recruit_school_label" varchar DEFAULT 'Asal kampus/sekolah' NOT NULL;
  ALTER TABLE "home" ADD COLUMN "team_recruit_wa_label" varchar DEFAULT 'Nomor WhatsApp' NOT NULL;
  ALTER TABLE "home" ADD COLUMN "team_recruit_wa_placeholder" varchar DEFAULT '081234567890' NOT NULL;
  ALTER TABLE "home" ADD COLUMN "team_recruit_interest_label" varchar DEFAULT 'Bidang minat' NOT NULL;
  ALTER TABLE "home" ADD COLUMN "team_recruit_interest_placeholder" varchar DEFAULT 'Pilih bidang' NOT NULL;
  ALTER TABLE "home" ADD COLUMN "team_recruit_portfolio_label" varchar DEFAULT 'Link portofolio' NOT NULL;
  ALTER TABLE "home" ADD COLUMN "team_recruit_portfolio_placeholder" varchar DEFAULT 'https://…' NOT NULL;
  ALTER TABLE "home" ADD COLUMN "team_recruit_optional_label" varchar DEFAULT '(opsional)' NOT NULL;
  ALTER TABLE "home" ADD COLUMN "team_recruit_cv_label" varchar DEFAULT 'Upload CV' NOT NULL;
  ALTER TABLE "home" ADD COLUMN "team_recruit_cv_hint" varchar DEFAULT 'PDF, maks. 2 MB' NOT NULL;
  ALTER TABLE "home" ADD COLUMN "team_recruit_reason_label" varchar DEFAULT 'Alasan ingin magang' NOT NULL;
  ALTER TABLE "home" ADD COLUMN "team_recruit_reason_placeholder" varchar DEFAULT 'Ceritakan motivasimu dan apa yang ingin kamu pelajari.' NOT NULL;
  ALTER TABLE "home" ADD COLUMN "team_recruit_consent_text" varchar DEFAULT 'Saya setuju data ini hanya dipakai untuk proses seleksi magang Mudapedia.' NOT NULL;
  ALTER TABLE "home" ADD COLUMN "team_recruit_submit_label" varchar DEFAULT '▶ Kirim pendaftaran' NOT NULL;
  ALTER TABLE "home" ADD COLUMN "team_recruit_sending_label" varchar DEFAULT 'Mengirim…' NOT NULL;
  ALTER TABLE "home" ADD COLUMN "team_recruit_success_title" varchar DEFAULT 'Pendaftaran diterima!' NOT NULL;
  ALTER TABLE "home" ADD COLUMN "team_recruit_success_body" varchar DEFAULT 'Tim kami akan menghubungimu lewat email atau WhatsApp.' NOT NULL;
  ALTER TABLE "intern_applicants" ADD CONSTRAINT "intern_applicants_batch_id_intern_batches_id_fk" FOREIGN KEY ("batch_id") REFERENCES "public"."intern_batches"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "intern_applicants" ADD CONSTRAINT "intern_applicants_cv_id_intern_cvs_id_fk" FOREIGN KEY ("cv_id") REFERENCES "public"."intern_cvs"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_team_recruit_interests" ADD CONSTRAINT "home_team_recruit_interests_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "intern_applicants_batch_idx" ON "intern_applicants" USING btree ("batch_id");
  CREATE INDEX "intern_applicants_cv_idx" ON "intern_applicants" USING btree ("cv_id");
  CREATE INDEX "intern_applicants_ip_hash_idx" ON "intern_applicants" USING btree ("ip_hash");
  CREATE INDEX "intern_applicants_updated_at_idx" ON "intern_applicants" USING btree ("updated_at");
  CREATE INDEX "intern_applicants_created_at_idx" ON "intern_applicants" USING btree ("created_at");
  CREATE INDEX "intern_cvs_updated_at_idx" ON "intern_cvs" USING btree ("updated_at");
  CREATE INDEX "intern_cvs_created_at_idx" ON "intern_cvs" USING btree ("created_at");
  CREATE UNIQUE INDEX "intern_cvs_filename_idx" ON "intern_cvs" USING btree ("filename");
  CREATE INDEX "home_team_recruit_interests_order_idx" ON "home_team_recruit_interests" USING btree ("_order");
  CREATE INDEX "home_team_recruit_interests_parent_id_idx" ON "home_team_recruit_interests" USING btree ("_parent_id");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_intern_applicants_fk" FOREIGN KEY ("intern_applicants_id") REFERENCES "public"."intern_applicants"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_intern_cvs_fk" FOREIGN KEY ("intern_cvs_id") REFERENCES "public"."intern_cvs"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_intern_applicants_id_idx" ON "payload_locked_documents_rels" USING btree ("intern_applicants_id");
  CREATE INDEX "payload_locked_documents_rels_intern_cvs_id_idx" ON "payload_locked_documents_rels" USING btree ("intern_cvs_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "intern_applicants" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "intern_cvs" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_team_recruit_interests" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "intern_applicants" CASCADE;
  DROP TABLE "intern_cvs" CASCADE;
  DROP TABLE "home_team_recruit_interests" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_intern_applicants_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_intern_cvs_fk";
  
  DROP INDEX "payload_locked_documents_rels_intern_applicants_id_idx";
  DROP INDEX "payload_locked_documents_rels_intern_cvs_id_idx";
  ALTER TABLE "intern_batches" DROP COLUMN "registration_open";
  ALTER TABLE "intern_batches" DROP COLUMN "registration_deadline";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "intern_applicants_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "intern_cvs_id";
  ALTER TABLE "home" DROP COLUMN "team_recruit_tag";
  ALTER TABLE "home" DROP COLUMN "team_recruit_title";
  ALTER TABLE "home" DROP COLUMN "team_recruit_body";
  ALTER TABLE "home" DROP COLUMN "team_recruit_start_label";
  ALTER TABLE "home" DROP COLUMN "team_recruit_deadline_label";
  ALTER TABLE "home" DROP COLUMN "team_recruit_apply_label";
  ALTER TABLE "home" DROP COLUMN "team_recruit_close_label";
  ALTER TABLE "home" DROP COLUMN "team_recruit_full_name_label";
  ALTER TABLE "home" DROP COLUMN "team_recruit_email_label";
  ALTER TABLE "home" DROP COLUMN "team_recruit_school_label";
  ALTER TABLE "home" DROP COLUMN "team_recruit_wa_label";
  ALTER TABLE "home" DROP COLUMN "team_recruit_wa_placeholder";
  ALTER TABLE "home" DROP COLUMN "team_recruit_interest_label";
  ALTER TABLE "home" DROP COLUMN "team_recruit_interest_placeholder";
  ALTER TABLE "home" DROP COLUMN "team_recruit_portfolio_label";
  ALTER TABLE "home" DROP COLUMN "team_recruit_portfolio_placeholder";
  ALTER TABLE "home" DROP COLUMN "team_recruit_optional_label";
  ALTER TABLE "home" DROP COLUMN "team_recruit_cv_label";
  ALTER TABLE "home" DROP COLUMN "team_recruit_cv_hint";
  ALTER TABLE "home" DROP COLUMN "team_recruit_reason_label";
  ALTER TABLE "home" DROP COLUMN "team_recruit_reason_placeholder";
  ALTER TABLE "home" DROP COLUMN "team_recruit_consent_text";
  ALTER TABLE "home" DROP COLUMN "team_recruit_submit_label";
  ALTER TABLE "home" DROP COLUMN "team_recruit_sending_label";
  ALTER TABLE "home" DROP COLUMN "team_recruit_success_title";
  ALTER TABLE "home" DROP COLUMN "team_recruit_success_body";
  DROP TYPE "public"."enum_intern_applicants_status";`)
}
