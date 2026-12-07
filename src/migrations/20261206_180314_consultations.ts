import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_consultations_status" AS ENUM('baru', 'dihubungi', 'selesai');
  CREATE TABLE "consultations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"status" "enum_consultations_status" DEFAULT 'baru' NOT NULL,
  	"name" varchar NOT NULL,
  	"contact" varchar NOT NULL,
  	"project_type" varchar NOT NULL,
  	"budget" varchar,
  	"message" varchar NOT NULL,
  	"ip_hash" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "consultations_id" integer;
  ALTER TABLE "home" ADD COLUMN "shop_form_cta_label" varchar DEFAULT 'Isi form konsultasi' NOT NULL;
  ALTER TABLE "home" ADD COLUMN "final_form_title" varchar DEFAULT 'KIRIM QUEST' NOT NULL;
  ALTER TABLE "home" ADD COLUMN "final_form_submit_label" varchar DEFAULT '▶ Kirim quest' NOT NULL;
  ALTER TABLE "home" ADD COLUMN "final_form_sending_label" varchar DEFAULT 'Mengirim…' NOT NULL;
  ALTER TABLE "home" ADD COLUMN "final_form_intro" varchar DEFAULT 'Lebih suka lewat form? Isi quest di bawah, tim kami akan menghubungimu.' NOT NULL;
  ALTER TABLE "home" ADD COLUMN "final_form_name_label" varchar DEFAULT 'Nama' NOT NULL;
  ALTER TABLE "home" ADD COLUMN "final_form_name_placeholder" varchar DEFAULT 'Nama kamu' NOT NULL;
  ALTER TABLE "home" ADD COLUMN "final_form_contact_label" varchar DEFAULT 'Email atau WhatsApp' NOT NULL;
  ALTER TABLE "home" ADD COLUMN "final_form_contact_placeholder" varchar DEFAULT 'nama@email.com atau 0812…' NOT NULL;
  ALTER TABLE "home" ADD COLUMN "final_form_type_label" varchar DEFAULT 'Jenis proyek' NOT NULL;
  ALTER TABLE "home" ADD COLUMN "final_form_type_placeholder" varchar DEFAULT 'Pilih jenis proyek' NOT NULL;
  ALTER TABLE "home" ADD COLUMN "final_form_other_label" varchar DEFAULT 'Lainnya' NOT NULL;
  ALTER TABLE "home" ADD COLUMN "final_form_budget_label" varchar DEFAULT 'Perkiraan budget' NOT NULL;
  ALTER TABLE "home" ADD COLUMN "final_form_budget_placeholder" varchar DEFAULT 'Mis. Rp 50 juta' NOT NULL;
  ALTER TABLE "home" ADD COLUMN "final_form_optional_label" varchar DEFAULT '(opsional)' NOT NULL;
  ALTER TABLE "home" ADD COLUMN "final_form_message_label" varchar DEFAULT 'Pesan' NOT NULL;
  ALTER TABLE "home" ADD COLUMN "final_form_message_placeholder" varchar DEFAULT 'Ceritakan proyekmu: tujuan, jaringan, target waktu…' NOT NULL;
  ALTER TABLE "home" ADD COLUMN "final_form_success_title" varchar DEFAULT 'Quest diterima!' NOT NULL;
  ALTER TABLE "home" ADD COLUMN "final_form_success_body" varchar DEFAULT 'Tim kami akan menghubungimu.' NOT NULL;
  ALTER TABLE "home" ADD COLUMN "final_form_again_label" varchar DEFAULT 'Kirim quest lain' NOT NULL;
  CREATE INDEX "consultations_ip_hash_idx" ON "consultations" USING btree ("ip_hash");
  CREATE INDEX "consultations_updated_at_idx" ON "consultations" USING btree ("updated_at");
  CREATE INDEX "consultations_created_at_idx" ON "consultations" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_consultations_fk" FOREIGN KEY ("consultations_id") REFERENCES "public"."consultations"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_consultations_id_idx" ON "payload_locked_documents_rels" USING btree ("consultations_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "consultations" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "consultations" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_consultations_fk";
  
  DROP INDEX "payload_locked_documents_rels_consultations_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "consultations_id";
  ALTER TABLE "home" DROP COLUMN "shop_form_cta_label";
  ALTER TABLE "home" DROP COLUMN "final_form_title";
  ALTER TABLE "home" DROP COLUMN "final_form_submit_label";
  ALTER TABLE "home" DROP COLUMN "final_form_sending_label";
  ALTER TABLE "home" DROP COLUMN "final_form_intro";
  ALTER TABLE "home" DROP COLUMN "final_form_name_label";
  ALTER TABLE "home" DROP COLUMN "final_form_name_placeholder";
  ALTER TABLE "home" DROP COLUMN "final_form_contact_label";
  ALTER TABLE "home" DROP COLUMN "final_form_contact_placeholder";
  ALTER TABLE "home" DROP COLUMN "final_form_type_label";
  ALTER TABLE "home" DROP COLUMN "final_form_type_placeholder";
  ALTER TABLE "home" DROP COLUMN "final_form_other_label";
  ALTER TABLE "home" DROP COLUMN "final_form_budget_label";
  ALTER TABLE "home" DROP COLUMN "final_form_budget_placeholder";
  ALTER TABLE "home" DROP COLUMN "final_form_optional_label";
  ALTER TABLE "home" DROP COLUMN "final_form_message_label";
  ALTER TABLE "home" DROP COLUMN "final_form_message_placeholder";
  ALTER TABLE "home" DROP COLUMN "final_form_success_title";
  ALTER TABLE "home" DROP COLUMN "final_form_success_body";
  ALTER TABLE "home" DROP COLUMN "final_form_again_label";
  DROP TYPE "public"."enum_consultations_status";`)
}
