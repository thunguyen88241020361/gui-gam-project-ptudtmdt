-- CreateExtension
CREATE EXTENSION IF NOT EXISTS "btree_gist";

-- CreateExtension
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- CreateTable
CREATE TABLE "users" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "email" VARCHAR(255) NOT NULL,
    "password_hash" TEXT NOT NULL,
    "full_name" VARCHAR(120) NOT NULL,
    "phone" VARCHAR(20),
    "avatar_url" TEXT,
    "role" VARCHAR(20) NOT NULL,
    "status" VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    "locked_reason" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "administrative_units" (
    "code" VARCHAR(10) NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "level" VARCHAR(20) NOT NULL,
    "parent_code" VARCHAR(10),

    CONSTRAINT "administrative_units_pkey" PRIMARY KEY ("code")
);

-- CreateTable
CREATE TABLE "providers" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "owner_user_id" UUID NOT NULL,
    "name" VARCHAR(150) NOT NULL,
    "slug" VARCHAR(170),
    "logo_url" TEXT,
    "cover_image_url" TEXT,
    "description" TEXT,
    "phone" VARCHAR(20),
    "email" VARCHAR(255),
    "head_office_address" VARCHAR(255),
    "province_code" VARCHAR(10),
    "cancellation_policy" TEXT,
    "has_insurance" BOOLEAN NOT NULL DEFAULT false,
    "bank_name" VARCHAR(100),
    "bank_account_number" VARCHAR(30),
    "bank_account_name" VARCHAR(120),
    "status" VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    "rejection_reason" TEXT,
    "approved_at" TIMESTAMPTZ(6),
    "approved_by" UUID,
    "rating_avg" DECIMAL(2,1) NOT NULL DEFAULT 0,
    "rating_count" INTEGER NOT NULL DEFAULT 0,
    "completed_booking_count" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "providers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "provider_service_areas" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "provider_id" UUID NOT NULL,
    "area_code" VARCHAR(10) NOT NULL,

    CONSTRAINT "provider_service_areas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "service_categories" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" VARCHAR(100) NOT NULL,
    "slug" VARCHAR(120) NOT NULL,
    "description" TEXT,
    "icon_url" TEXT,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "service_categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "services" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "provider_id" UUID NOT NULL,
    "category_id" UUID NOT NULL,
    "name" VARCHAR(150) NOT NULL,
    "description" TEXT,
    "image_url" TEXT,
    "included_features" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "pricing_unit" VARCHAR(20) NOT NULL,
    "price" INTEGER NOT NULL,
    "duration_minutes" INTEGER,
    "min_quantity" SMALLINT NOT NULL DEFAULT 1,
    "max_quantity" SMALLINT,
    "sale_price" INTEGER,
    "sale_starts_at" TIMESTAMPTZ(6),
    "sale_ends_at" TIMESTAMPTZ(6),
    "is_flash_sale" BOOLEAN NOT NULL DEFAULT false,
    "sold_count" INTEGER NOT NULL DEFAULT 0,
    "status" VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "services_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "caregivers" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "provider_id" UUID NOT NULL,
    "full_name" VARCHAR(120) NOT NULL,
    "avatar_url" TEXT,
    "gender" VARCHAR(10) NOT NULL,
    "birth_year" SMALLINT,
    "years_experience" SMALLINT NOT NULL DEFAULT 0,
    "bio" TEXT,
    "skills" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "certificates" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "phone" VARCHAR(20),
    "status" VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    "rating_avg" DECIMAL(2,1) NOT NULL DEFAULT 0,
    "rating_count" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "caregivers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "caregiver_services" (
    "caregiver_id" UUID NOT NULL,
    "service_id" UUID NOT NULL,

    CONSTRAINT "caregiver_services_pkey" PRIMARY KEY ("caregiver_id","service_id")
);

-- CreateTable
CREATE TABLE "caregiver_weekly_availability" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "caregiver_id" UUID NOT NULL,
    "weekday" SMALLINT NOT NULL,
    "start_time" TIME(0) NOT NULL,
    "end_time" TIME(0) NOT NULL,

    CONSTRAINT "caregiver_weekly_availability_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cart_items" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "customer_id" UUID NOT NULL,
    "provider_id" UUID NOT NULL,
    "service_id" UUID NOT NULL,
    "caregiver_id" UUID,
    "start_at" TIMESTAMPTZ(6) NOT NULL,
    "quantity" SMALLINT NOT NULL DEFAULT 1,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "cart_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "orders" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "order_code" VARCHAR(20) NOT NULL,
    "customer_id" UUID NOT NULL,
    "provider_id" UUID NOT NULL,
    "payment_status" VARCHAR(30) NOT NULL DEFAULT 'UNPAID',
    "recipient_name" VARCHAR(120) NOT NULL,
    "recipient_birth_year" SMALLINT,
    "recipient_gender" VARCHAR(10),
    "recipient_mobility_level" VARCHAR(20),
    "recipient_medical_notes" TEXT,
    "province_code" VARCHAR(10) NOT NULL,
    "district_code" VARCHAR(10),
    "ward_code" VARCHAR(10) NOT NULL,
    "street_address" VARCHAR(255) NOT NULL,
    "full_address" TEXT NOT NULL,
    "contact_name" VARCHAR(120) NOT NULL,
    "contact_phone" VARCHAR(20) NOT NULL,
    "customer_note" TEXT,
    "list_amount" INTEGER NOT NULL,
    "sale_discount_amount" INTEGER NOT NULL DEFAULT 0,
    "voucher_id" UUID,
    "voucher_code" VARCHAR(50),
    "voucher_discount_amount" INTEGER NOT NULL DEFAULT 0,
    "total_amount" INTEGER NOT NULL,
    "free_cancel_hours" SMALLINT NOT NULL,
    "late_cancel_refund_percent" SMALLINT NOT NULL,
    "payment_expires_at" TIMESTAMPTZ(6) NOT NULL,
    "paid_at" TIMESTAMPTZ(6),
    "refunded_amount" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "orders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "bookings" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "booking_code" VARCHAR(24) NOT NULL,
    "order_id" UUID NOT NULL,
    "customer_id" UUID NOT NULL,
    "provider_id" UUID NOT NULL,
    "service_id" UUID NOT NULL,
    "caregiver_id" UUID,
    "service_name" VARCHAR(150) NOT NULL,
    "pricing_unit" VARCHAR(20) NOT NULL,
    "list_unit_price" INTEGER NOT NULL,
    "unit_price" INTEGER NOT NULL,
    "quantity" SMALLINT NOT NULL,
    "subtotal_amount" INTEGER NOT NULL,
    "sale_discount_amount" INTEGER NOT NULL DEFAULT 0,
    "voucher_discount_amount" INTEGER NOT NULL DEFAULT 0,
    "total_amount" INTEGER NOT NULL,
    "start_at" TIMESTAMPTZ(6) NOT NULL,
    "end_at" TIMESTAMPTZ(6) NOT NULL,
    "blocked_until" TIMESTAMPTZ(6) NOT NULL,
    "time_range" tstzrange GENERATED ALWAYS AS (tstzrange("start_at", "blocked_until", '[)')) STORED,
    "status" VARCHAR(20) NOT NULL DEFAULT 'PENDING_PAYMENT',
    "commission_rule_id" UUID,
    "commission_type" VARCHAR(20) NOT NULL,
    "commission_value" DECIMAL(12,2) NOT NULL,
    "commission_amount" INTEGER NOT NULL,
    "provider_payout_amount" INTEGER NOT NULL,
    "payout_id" UUID,
    "refund_amount" INTEGER NOT NULL DEFAULT 0,
    "confirmed_at" TIMESTAMPTZ(6),
    "completed_at" TIMESTAMPTZ(6),
    "cancelled_at" TIMESTAMPTZ(6),
    "refunded_at" TIMESTAMPTZ(6),
    "cancelled_by" UUID,
    "cancel_reason" TEXT,
    "reject_reason" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "bookings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "booking_status_history" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "booking_id" UUID NOT NULL,
    "from_status" VARCHAR(20),
    "to_status" VARCHAR(20) NOT NULL,
    "changed_by" UUID,
    "note" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "booking_status_history_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payments" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "order_id" UUID NOT NULL,
    "booking_id" UUID,
    "gateway" VARCHAR(20) NOT NULL,
    "type" VARCHAR(20) NOT NULL,
    "amount" INTEGER NOT NULL,
    "status" VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    "txn_ref" VARCHAR(50) NOT NULL,
    "gateway_txn_no" VARCHAR(50),
    "bank_code" VARCHAR(20),
    "response_code" VARCHAR(10),
    "raw_response" JSONB,
    "paid_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "payments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "commission_rules" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" VARCHAR(100) NOT NULL,
    "provider_id" UUID,
    "category_id" UUID,
    "calc_type" VARCHAR(20) NOT NULL,
    "rate_value" DECIMAL(12,2) NOT NULL,
    "effective_from" TIMESTAMPTZ(6) NOT NULL,
    "effective_to" TIMESTAMPTZ(6),
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "commission_rules_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "provider_payouts" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "provider_id" UUID NOT NULL,
    "period_start" DATE NOT NULL,
    "period_end" DATE NOT NULL,
    "booking_count" INTEGER NOT NULL,
    "gross_amount" INTEGER NOT NULL,
    "commission_amount" INTEGER NOT NULL,
    "payout_amount" INTEGER NOT NULL,
    "status" VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    "paid_at" TIMESTAMPTZ(6),
    "paid_by" UUID,
    "transfer_reference" VARCHAR(100),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "provider_payouts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "vouchers" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "code" VARCHAR(50) NOT NULL,
    "name" VARCHAR(150) NOT NULL,
    "description" TEXT,
    "discount_type" VARCHAR(20) NOT NULL,
    "discount_value" DECIMAL(12,2) NOT NULL,
    "max_discount_amount" INTEGER,
    "min_order_amount" INTEGER NOT NULL DEFAULT 0,
    "provider_id" UUID,
    "usage_limit_total" INTEGER,
    "usage_limit_per_user" INTEGER NOT NULL DEFAULT 1,
    "starts_at" TIMESTAMPTZ(6) NOT NULL,
    "ends_at" TIMESTAMPTZ(6) NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_by" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "vouchers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reviews" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "booking_id" UUID NOT NULL,
    "customer_id" UUID NOT NULL,
    "provider_id" UUID NOT NULL,
    "caregiver_id" UUID,
    "provider_rating" SMALLINT NOT NULL,
    "provider_comment" TEXT,
    "caregiver_rating" SMALLINT,
    "caregiver_comment" TEXT,
    "is_hidden" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "reviews_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "wishlists" (
    "customer_id" UUID NOT NULL,
    "provider_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "wishlists_pkey" PRIMARY KEY ("customer_id","provider_id")
);

-- CreateTable
CREATE TABLE "system_settings" (
    "key" VARCHAR(100) NOT NULL,
    "value" JSONB NOT NULL,
    "description" TEXT,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "system_settings_pkey" PRIMARY KEY ("key")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE INDEX "administrative_units_parent_code_idx" ON "administrative_units"("parent_code");

-- CreateIndex
CREATE UNIQUE INDEX "providers_owner_user_id_key" ON "providers"("owner_user_id");

-- CreateIndex
CREATE UNIQUE INDEX "providers_slug_key" ON "providers"("slug");

-- CreateIndex
CREATE INDEX "providers_status_idx" ON "providers"("status");

-- CreateIndex
CREATE INDEX "provider_service_areas_area_code_idx" ON "provider_service_areas"("area_code");

-- CreateIndex
CREATE UNIQUE INDEX "provider_service_areas_provider_id_area_code_key" ON "provider_service_areas"("provider_id", "area_code");

-- CreateIndex
CREATE UNIQUE INDEX "service_categories_slug_key" ON "service_categories"("slug");

-- CreateIndex
CREATE INDEX "services_provider_id_idx" ON "services"("provider_id");

-- CreateIndex
CREATE INDEX "services_category_id_idx" ON "services"("category_id");

-- CreateIndex
CREATE INDEX "caregivers_provider_id_idx" ON "caregivers"("provider_id");

-- CreateIndex
CREATE INDEX "caregiver_weekly_availability_caregiver_id_weekday_idx" ON "caregiver_weekly_availability"("caregiver_id", "weekday");

-- CreateIndex
CREATE INDEX "cart_items_customer_id_idx" ON "cart_items"("customer_id");

-- CreateIndex
CREATE UNIQUE INDEX "orders_order_code_key" ON "orders"("order_code");

-- CreateIndex
CREATE INDEX "orders_customer_id_idx" ON "orders"("customer_id");

-- CreateIndex
CREATE INDEX "orders_provider_id_idx" ON "orders"("provider_id");

-- CreateIndex
CREATE INDEX "orders_payment_status_payment_expires_at_idx" ON "orders"("payment_status", "payment_expires_at");

-- CreateIndex
CREATE UNIQUE INDEX "bookings_booking_code_key" ON "bookings"("booking_code");

-- CreateIndex
CREATE INDEX "bookings_customer_id_status_idx" ON "bookings"("customer_id", "status");

-- CreateIndex
CREATE INDEX "bookings_provider_id_status_idx" ON "bookings"("provider_id", "status");

-- CreateIndex
CREATE INDEX "bookings_caregiver_id_start_at_idx" ON "bookings"("caregiver_id", "start_at");

-- CreateIndex
CREATE INDEX "bookings_order_id_idx" ON "bookings"("order_id");

-- CreateIndex
CREATE INDEX "booking_status_history_booking_id_idx" ON "booking_status_history"("booking_id");

-- CreateIndex
CREATE UNIQUE INDEX "payments_txn_ref_key" ON "payments"("txn_ref");

-- CreateIndex
CREATE INDEX "payments_order_id_idx" ON "payments"("order_id");

-- CreateIndex
CREATE UNIQUE INDEX "provider_payouts_provider_id_period_start_key" ON "provider_payouts"("provider_id", "period_start");

-- CreateIndex
CREATE UNIQUE INDEX "vouchers_code_key" ON "vouchers"("code");

-- CreateIndex
CREATE UNIQUE INDEX "reviews_booking_id_key" ON "reviews"("booking_id");

-- CreateIndex
CREATE INDEX "reviews_provider_id_idx" ON "reviews"("provider_id");

-- CreateIndex
CREATE INDEX "reviews_caregiver_id_idx" ON "reviews"("caregiver_id");

-- AddForeignKey
ALTER TABLE "administrative_units" ADD CONSTRAINT "administrative_units_parent_code_fkey" FOREIGN KEY ("parent_code") REFERENCES "administrative_units"("code") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "providers" ADD CONSTRAINT "providers_owner_user_id_fkey" FOREIGN KEY ("owner_user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "providers" ADD CONSTRAINT "providers_approved_by_fkey" FOREIGN KEY ("approved_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "providers" ADD CONSTRAINT "providers_province_code_fkey" FOREIGN KEY ("province_code") REFERENCES "administrative_units"("code") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "provider_service_areas" ADD CONSTRAINT "provider_service_areas_provider_id_fkey" FOREIGN KEY ("provider_id") REFERENCES "providers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "provider_service_areas" ADD CONSTRAINT "provider_service_areas_area_code_fkey" FOREIGN KEY ("area_code") REFERENCES "administrative_units"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "services" ADD CONSTRAINT "services_provider_id_fkey" FOREIGN KEY ("provider_id") REFERENCES "providers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "services" ADD CONSTRAINT "services_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "service_categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "caregivers" ADD CONSTRAINT "caregivers_provider_id_fkey" FOREIGN KEY ("provider_id") REFERENCES "providers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "caregiver_services" ADD CONSTRAINT "caregiver_services_caregiver_id_fkey" FOREIGN KEY ("caregiver_id") REFERENCES "caregivers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "caregiver_services" ADD CONSTRAINT "caregiver_services_service_id_fkey" FOREIGN KEY ("service_id") REFERENCES "services"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "caregiver_weekly_availability" ADD CONSTRAINT "caregiver_weekly_availability_caregiver_id_fkey" FOREIGN KEY ("caregiver_id") REFERENCES "caregivers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cart_items" ADD CONSTRAINT "cart_items_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cart_items" ADD CONSTRAINT "cart_items_provider_id_fkey" FOREIGN KEY ("provider_id") REFERENCES "providers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cart_items" ADD CONSTRAINT "cart_items_service_id_fkey" FOREIGN KEY ("service_id") REFERENCES "services"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cart_items" ADD CONSTRAINT "cart_items_caregiver_id_fkey" FOREIGN KEY ("caregiver_id") REFERENCES "caregivers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "orders" ADD CONSTRAINT "orders_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "orders" ADD CONSTRAINT "orders_provider_id_fkey" FOREIGN KEY ("provider_id") REFERENCES "providers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "orders" ADD CONSTRAINT "orders_province_code_fkey" FOREIGN KEY ("province_code") REFERENCES "administrative_units"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "orders" ADD CONSTRAINT "orders_district_code_fkey" FOREIGN KEY ("district_code") REFERENCES "administrative_units"("code") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "orders" ADD CONSTRAINT "orders_ward_code_fkey" FOREIGN KEY ("ward_code") REFERENCES "administrative_units"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "orders" ADD CONSTRAINT "orders_voucher_id_fkey" FOREIGN KEY ("voucher_id") REFERENCES "vouchers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_provider_id_fkey" FOREIGN KEY ("provider_id") REFERENCES "providers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_service_id_fkey" FOREIGN KEY ("service_id") REFERENCES "services"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_caregiver_id_fkey" FOREIGN KEY ("caregiver_id") REFERENCES "caregivers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_commission_rule_id_fkey" FOREIGN KEY ("commission_rule_id") REFERENCES "commission_rules"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_payout_id_fkey" FOREIGN KEY ("payout_id") REFERENCES "provider_payouts"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_cancelled_by_fkey" FOREIGN KEY ("cancelled_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "booking_status_history" ADD CONSTRAINT "booking_status_history_booking_id_fkey" FOREIGN KEY ("booking_id") REFERENCES "bookings"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "booking_status_history" ADD CONSTRAINT "booking_status_history_changed_by_fkey" FOREIGN KEY ("changed_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments" ADD CONSTRAINT "payments_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments" ADD CONSTRAINT "payments_booking_id_fkey" FOREIGN KEY ("booking_id") REFERENCES "bookings"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "commission_rules" ADD CONSTRAINT "commission_rules_provider_id_fkey" FOREIGN KEY ("provider_id") REFERENCES "providers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "commission_rules" ADD CONSTRAINT "commission_rules_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "service_categories"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "provider_payouts" ADD CONSTRAINT "provider_payouts_provider_id_fkey" FOREIGN KEY ("provider_id") REFERENCES "providers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "provider_payouts" ADD CONSTRAINT "provider_payouts_paid_by_fkey" FOREIGN KEY ("paid_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vouchers" ADD CONSTRAINT "vouchers_provider_id_fkey" FOREIGN KEY ("provider_id") REFERENCES "providers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vouchers" ADD CONSTRAINT "vouchers_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_booking_id_fkey" FOREIGN KEY ("booking_id") REFERENCES "bookings"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_provider_id_fkey" FOREIGN KEY ("provider_id") REFERENCES "providers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_caregiver_id_fkey" FOREIGN KEY ("caregiver_id") REFERENCES "caregivers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "wishlists" ADD CONSTRAINT "wishlists_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "wishlists" ADD CONSTRAINT "wishlists_provider_id_fkey" FOREIGN KEY ("provider_id") REFERENCES "providers"("id") ON DELETE CASCADE ON UPDATE CASCADE;


-- =====================================================================
-- Ràng buộc bổ sung (PROJECT_SPEC mục 2, 5): CHECK cho giá trị viết HOA,
-- khoảng giá trị hợp lệ, và exclusion constraint chống trùng lịch nhân viên.
-- =====================================================================

ALTER TABLE "users"
  ADD CONSTRAINT "users_role_check" CHECK ("role" IN ('CUSTOMER','PROVIDER','ADMIN')),
  ADD CONSTRAINT "users_status_check" CHECK ("status" IN ('ACTIVE','LOCKED'));

ALTER TABLE "administrative_units"
  ADD CONSTRAINT "administrative_units_level_check" CHECK ("level" IN ('PROVINCE','DISTRICT','WARD'));

ALTER TABLE "providers"
  ADD CONSTRAINT "providers_status_check" CHECK ("status" IN ('PENDING','APPROVED','REJECTED'));

ALTER TABLE "services"
  ADD CONSTRAINT "services_pricing_unit_check" CHECK ("pricing_unit" IN ('HOUR','SESSION','VISIT','MONTH')),
  ADD CONSTRAINT "services_status_check" CHECK ("status" IN ('ACTIVE','HIDDEN')),
  ADD CONSTRAINT "services_price_check" CHECK ("price" >= 0),
  ADD CONSTRAINT "services_sale_price_check" CHECK ("sale_price" IS NULL OR ("sale_price" >= 0 AND "sale_price" < "price")),
  ADD CONSTRAINT "services_sale_period_check" CHECK ("sale_price" IS NULL OR ("sale_starts_at" IS NOT NULL AND "sale_ends_at" IS NOT NULL AND "sale_ends_at" > "sale_starts_at")),
  ADD CONSTRAINT "services_duration_check" CHECK ("pricing_unit" NOT IN ('SESSION','VISIT') OR "duration_minutes" > 0),
  ADD CONSTRAINT "services_quantity_check" CHECK ("min_quantity" >= 1 AND ("max_quantity" IS NULL OR "max_quantity" >= "min_quantity"));

ALTER TABLE "caregivers"
  ADD CONSTRAINT "caregivers_gender_check" CHECK ("gender" IN ('MALE','FEMALE','OTHER')),
  ADD CONSTRAINT "caregivers_status_check" CHECK ("status" IN ('ACTIVE','INACTIVE'));

ALTER TABLE "caregiver_weekly_availability"
  ADD CONSTRAINT "caregiver_weekly_availability_weekday_check" CHECK ("weekday" BETWEEN 0 AND 6),
  ADD CONSTRAINT "caregiver_weekly_availability_time_check" CHECK ("end_time" > "start_time");

ALTER TABLE "cart_items"
  ADD CONSTRAINT "cart_items_quantity_check" CHECK ("quantity" >= 1);

ALTER TABLE "orders"
  ADD CONSTRAINT "orders_payment_status_check" CHECK ("payment_status" IN ('UNPAID','PAID','EXPIRED','PARTIALLY_REFUNDED','REFUNDED')),
  ADD CONSTRAINT "orders_recipient_gender_check" CHECK ("recipient_gender" IS NULL OR "recipient_gender" IN ('MALE','FEMALE','OTHER')),
  ADD CONSTRAINT "orders_recipient_mobility_check" CHECK ("recipient_mobility_level" IS NULL OR "recipient_mobility_level" IN ('INDEPENDENT','ASSISTED','BEDRIDDEN'));

ALTER TABLE "bookings"
  ADD CONSTRAINT "bookings_status_check" CHECK ("status" IN ('PENDING_PAYMENT','PENDING','CONFIRMED','COMPLETED','REJECTED','CANCELLED','EXPIRED')),
  ADD CONSTRAINT "bookings_pricing_unit_check" CHECK ("pricing_unit" IN ('HOUR','SESSION','VISIT','MONTH')),
  ADD CONSTRAINT "bookings_commission_type_check" CHECK ("commission_type" IN ('PERCENT','FIXED')),
  ADD CONSTRAINT "bookings_quantity_check" CHECK ("quantity" >= 1),
  ADD CONSTRAINT "bookings_time_check" CHECK ("end_at" > "start_at" AND "blocked_until" >= "end_at");

-- Một nhân viên không có 2 lịch đặt còn hiệu lực giao nhau (tính cả thời gian nghỉ giữa 2 lịch).
ALTER TABLE "bookings" ADD CONSTRAINT "no_caregiver_overlap"
  EXCLUDE USING gist ("caregiver_id" WITH =, "time_range" WITH &&)
  WHERE ("status" NOT IN ('CANCELLED','REJECTED','EXPIRED') AND "caregiver_id" IS NOT NULL);

ALTER TABLE "booking_status_history"
  ADD CONSTRAINT "booking_status_history_to_status_check" CHECK ("to_status" IN ('PENDING_PAYMENT','PENDING','CONFIRMED','COMPLETED','REJECTED','CANCELLED','EXPIRED'));

ALTER TABLE "payments"
  ADD CONSTRAINT "payments_gateway_check" CHECK ("gateway" IN ('VNPAY','MANUAL')),
  ADD CONSTRAINT "payments_type_check" CHECK ("type" IN ('PAYMENT','REFUND')),
  ADD CONSTRAINT "payments_status_check" CHECK ("status" IN ('PENDING','SUCCEEDED','FAILED')),
  ADD CONSTRAINT "payments_amount_check" CHECK ("amount" > 0);

ALTER TABLE "commission_rules"
  ADD CONSTRAINT "commission_rules_calc_type_check" CHECK ("calc_type" IN ('PERCENT','FIXED')),
  ADD CONSTRAINT "commission_rules_rate_value_check" CHECK ("rate_value" >= 0);

ALTER TABLE "provider_payouts"
  ADD CONSTRAINT "provider_payouts_status_check" CHECK ("status" IN ('PENDING','PAID')),
  ADD CONSTRAINT "provider_payouts_period_check" CHECK ("period_end" >= "period_start");

ALTER TABLE "vouchers"
  ADD CONSTRAINT "vouchers_discount_type_check" CHECK ("discount_type" IN ('PERCENT','FIXED')),
  ADD CONSTRAINT "vouchers_discount_value_check" CHECK ("discount_value" > 0),
  ADD CONSTRAINT "vouchers_period_check" CHECK ("ends_at" > "starts_at");

ALTER TABLE "reviews"
  ADD CONSTRAINT "reviews_provider_rating_check" CHECK ("provider_rating" BETWEEN 1 AND 5),
  ADD CONSTRAINT "reviews_caregiver_rating_check" CHECK ("caregiver_rating" IS NULL OR "caregiver_rating" BETWEEN 1 AND 5);
