-- CreateEnum
CREATE TYPE "Role" AS ENUM ('SALESPERSON', 'MANAGER', 'ADMIN');

-- CreateEnum
CREATE TYPE "ReportStatus" AS ENUM ('DRAFT', 'SUBMITTED');

-- CreateEnum
CREATE TYPE "TargetField" AS ENUM ('problem', 'plan');

-- CreateTable
CREATE TABLE "salesperson" (
    "salesperson_id" SERIAL NOT NULL,
    "employee_id" VARCHAR(50) NOT NULL,
    "name" VARCHAR(50) NOT NULL,
    "email" VARCHAR(100) NOT NULL,
    "password_hash" TEXT NOT NULL,
    "team" VARCHAR(50) NOT NULL,
    "rank" VARCHAR(30) NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'SALESPERSON',
    "manager_id" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "salesperson_pkey" PRIMARY KEY ("salesperson_id")
);

-- CreateTable
CREATE TABLE "customer" (
    "customer_id" SERIAL NOT NULL,
    "company_name" VARCHAR(100) NOT NULL,
    "contact_name" VARCHAR(50),
    "phone" VARCHAR(20),
    "address" VARCHAR(200),
    "industry" VARCHAR(50),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "customer_pkey" PRIMARY KEY ("customer_id")
);

-- CreateTable
CREATE TABLE "daily_report" (
    "report_id" SERIAL NOT NULL,
    "salesperson_id" INTEGER NOT NULL,
    "report_date" DATE NOT NULL,
    "problem" TEXT NOT NULL,
    "plan" TEXT NOT NULL,
    "status" "ReportStatus" NOT NULL DEFAULT 'DRAFT',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "daily_report_pkey" PRIMARY KEY ("report_id")
);

-- CreateTable
CREATE TABLE "visit_log" (
    "visit_id" SERIAL NOT NULL,
    "report_id" INTEGER NOT NULL,
    "customer_id" INTEGER NOT NULL,
    "visit_time" VARCHAR(5) NOT NULL,
    "content" TEXT NOT NULL,

    CONSTRAINT "visit_log_pkey" PRIMARY KEY ("visit_id")
);

-- CreateTable
CREATE TABLE "comment" (
    "comment_id" SERIAL NOT NULL,
    "report_id" INTEGER NOT NULL,
    "target_field" "TargetField" NOT NULL,
    "commenter_id" INTEGER NOT NULL,
    "content" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "comment_pkey" PRIMARY KEY ("comment_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "salesperson_employee_id_key" ON "salesperson"("employee_id");

-- CreateIndex
CREATE UNIQUE INDEX "salesperson_email_key" ON "salesperson"("email");

-- CreateIndex
CREATE UNIQUE INDEX "customer_company_name_key" ON "customer"("company_name");

-- CreateIndex
CREATE UNIQUE INDEX "daily_report_salesperson_id_report_date_key" ON "daily_report"("salesperson_id", "report_date");

-- AddForeignKey
ALTER TABLE "salesperson" ADD CONSTRAINT "salesperson_manager_id_fkey" FOREIGN KEY ("manager_id") REFERENCES "salesperson"("salesperson_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "daily_report" ADD CONSTRAINT "daily_report_salesperson_id_fkey" FOREIGN KEY ("salesperson_id") REFERENCES "salesperson"("salesperson_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "visit_log" ADD CONSTRAINT "visit_log_report_id_fkey" FOREIGN KEY ("report_id") REFERENCES "daily_report"("report_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "visit_log" ADD CONSTRAINT "visit_log_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customer"("customer_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "comment" ADD CONSTRAINT "comment_report_id_fkey" FOREIGN KEY ("report_id") REFERENCES "daily_report"("report_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "comment" ADD CONSTRAINT "comment_commenter_id_fkey" FOREIGN KEY ("commenter_id") REFERENCES "salesperson"("salesperson_id") ON DELETE RESTRICT ON UPDATE CASCADE;
