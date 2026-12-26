-- ---------------------------------------------------------------------------
-- Survey Client App - generic PostgreSQL schema (example DDL)
--
-- The application creates these tables automatically through Sequelize
-- (`sequelize.sync()`) on startup, so running this file is optional. Use it
-- when you prefer to provision the schema manually before the first start,
-- for example:
--
--   createdb survey_client_app
--   psql -d survey_client_app -f db/schema.postgres.sql
--
-- Table and column names are quoted camelCase to match the Sequelize models
-- in src/models. There are no foreign key constraints declared on purpose:
-- records are soft-deleted (deletedAt) and historical rows must survive the
-- removal of related master data.
-- ---------------------------------------------------------------------------

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ------------------------------------------------------------------ users --
CREATE TABLE IF NOT EXISTS "users" (
  "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
  "email" varchar(256) NOT NULL,
  "username" varchar(256),
  "phoneNumber" varchar(150),
  "passwordHash" varchar,
  "registerType" varchar NOT NULL DEFAULT 'password',
  "role" varchar NOT NULL DEFAULT 'panelist',
  "emailConfirmed" boolean NOT NULL DEFAULT false,
  "phoneNumberConfirmed" boolean NOT NULL DEFAULT false,
  "twoFactorEnabled" boolean NOT NULL DEFAULT false,
  "lockoutEnabled" boolean NOT NULL DEFAULT false,
  "lockoutEndDateUtc" timestamptz,
  "accessFailedCount" integer NOT NULL DEFAULT 0,
  "securityStamp" varchar,
  "resetToken" varchar,
  "resetTokenExpiry" timestamptz,
  "activeStatus" integer NOT NULL DEFAULT 0,
  "signupIp" varchar,
  "unsubscribeDate" timestamptz,
  "unsubscribeRequestDate" timestamptz,
  "deleteRequestDate" timestamptz,
  "deleteConfirmDate" timestamptz,
  "bounced" boolean NOT NULL DEFAULT false,
  "deletedAt" timestamptz,
  "createdAt" timestamptz NOT NULL DEFAULT now(),
  "updatedAt" timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "users_email_idx" ON "users" ("email");
CREATE INDEX IF NOT EXISTS "users_phoneNumber_idx" ON "users" ("phoneNumber");

-- --------------------------------------------------------- basic profiles --
CREATE TABLE IF NOT EXISTS "basic_profiles" (
  "userId" uuid NOT NULL,
  "firstName" varchar,
  "lastName" varchar,
  "gender" varchar,
  "mobile" varchar,
  "dateOfBirth" varchar,
  "referralSource" varchar,
  "addressLine1" varchar,
  "addressLine2" varchar,
  "country" varchar,
  "state" varchar,
  "city" varchar,
  "pinCode" varchar,
  "acceptTerms" boolean NOT NULL DEFAULT false,
  "registrationIp" varchar,
  "imagePath" varchar,
  "deletedAt" timestamptz,
  "createdAt" timestamptz NOT NULL DEFAULT now(),
  "updatedAt" timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY ("userId")
);

-- ------------------------------------------------------------- geographies --
CREATE TABLE IF NOT EXISTS "countries" (
  "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
  "name" varchar NOT NULL,
  "deletedAt" timestamptz,
  "createdAt" timestamptz NOT NULL DEFAULT now(),
  "updatedAt" timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "states" (
  "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
  "countryId" uuid NOT NULL,
  "name" varchar NOT NULL,
  "deletedAt" timestamptz,
  "createdAt" timestamptz NOT NULL DEFAULT now(),
  "updatedAt" timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "states_countryId_idx" ON "states" ("countryId");

CREATE TABLE IF NOT EXISTS "cities" (
  "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
  "stateId" uuid NOT NULL,
  "name" varchar NOT NULL,
  "tier" integer NOT NULL DEFAULT 1,
  "deletedAt" timestamptz,
  "createdAt" timestamptz NOT NULL DEFAULT now(),
  "updatedAt" timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "cities_stateId_idx" ON "cities" ("stateId");

-- -------------------------------------------------------- master data ------
CREATE TABLE IF NOT EXISTS "partners" (
  "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
  "name" varchar NOT NULL,
  "description" varchar,
  "successUrl" varchar,
  "overQuotaUrl" varchar,
  "disqualifiedUrl" varchar,
  "badTerminatedUrl" varchar,
  "deletedAt" timestamptz,
  "createdAt" timestamptz NOT NULL DEFAULT now(),
  "updatedAt" timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "labels" (
  "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
  "name" varchar NOT NULL,
  "description" varchar,
  "deletedAt" timestamptz,
  "createdAt" timestamptz NOT NULL DEFAULT now(),
  "updatedAt" timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "marketing_links" (
  "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
  "name" varchar NOT NULL,
  "description" varchar,
  "clicks" integer NOT NULL DEFAULT 0,
  "deletedAt" timestamptz,
  "createdAt" timestamptz NOT NULL DEFAULT now(),
  "updatedAt" timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY ("id")
);

-- ------------------------------------------------------ rewards & referrals --
CREATE TABLE IF NOT EXISTS "rewards" (
  "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
  "userId" uuid NOT NULL,
  "rewardDate" timestamptz NOT NULL DEFAULT now(),
  "points" integer NOT NULL DEFAULT 0,
  "rewardType" varchar NOT NULL,
  "rewardStatus" varchar NOT NULL DEFAULT 'Pending',
  "surveyId" uuid,
  "referralId" uuid,
  "revokeDate" timestamptz,
  "revokedById" uuid,
  "grantedById" uuid,
  "deletedAt" timestamptz,
  "createdAt" timestamptz NOT NULL DEFAULT now(),
  "updatedAt" timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "rewards_userId_idx" ON "rewards" ("userId");

CREATE TABLE IF NOT EXISTS "referrals" (
  "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
  "userId" uuid NOT NULL,
  "name" varchar,
  "email" varchar(400),
  "phoneNumber" varchar,
  "referralStatus" varchar NOT NULL DEFAULT 'Invited',
  "referralMethod" varchar NOT NULL DEFAULT 'Manual',
  "referredUserId" uuid,
  "approvalDate" timestamptz,
  "cancellationDate" timestamptz,
  "approvedById" uuid,
  "cancelledById" uuid,
  "deletedAt" timestamptz,
  "createdAt" timestamptz NOT NULL DEFAULT now(),
  "updatedAt" timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "referrals_userId_idx" ON "referrals" ("userId");

-- --------------------------------------------- redemption modes & requests --
CREATE TABLE IF NOT EXISTS "redemption_modes" (
  "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
  "name" varchar NOT NULL,
  "description" varchar,
  "minimumPoints" integer NOT NULL DEFAULT 0,
  "useName" boolean NOT NULL DEFAULT false,
  "usePhone" boolean NOT NULL DEFAULT false,
  "useAddress" boolean NOT NULL DEFAULT false,
  "deletedAt" timestamptz,
  "createdAt" timestamptz NOT NULL DEFAULT now(),
  "updatedAt" timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "redemption_requests" (
  "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
  "userId" uuid NOT NULL,
  "redemptionModeId" uuid NOT NULL,
  "redemptionModeTitle" varchar NOT NULL,
  "requestDate" timestamptz NOT NULL DEFAULT now(),
  "pointsRequested" integer NOT NULL DEFAULT 0,
  "pointsRedeemed" integer NOT NULL DEFAULT 0,
  "redemptionRequestStatus" varchar NOT NULL DEFAULT 'Pending',
  "notes" varchar,
  "adminNotes" varchar,
  "redemptionDate" timestamptz,
  "cancellationDate" timestamptz,
  "approvedById" uuid,
  "cancelledById" uuid,
  "deletedAt" timestamptz,
  "createdAt" timestamptz NOT NULL DEFAULT now(),
  "updatedAt" timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "redemption_requests_userId_idx" ON "redemption_requests" ("userId");

-- -------------------------------------------- profiles, questions & options --
CREATE TABLE IF NOT EXISTS "profiles" (
  "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
  "name" varchar NOT NULL,
  "description" varchar,
  "displayOrder" integer NOT NULL DEFAULT 0,
  "deletedAt" timestamptz,
  "createdAt" timestamptz NOT NULL DEFAULT now(),
  "updatedAt" timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "questions" (
  "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
  "profileId" uuid,
  "text" varchar NOT NULL,
  "hint" varchar,
  "displayOrder" integer NOT NULL DEFAULT 0,
  "isActive" boolean NOT NULL DEFAULT true,
  "displayType" integer NOT NULL DEFAULT 1,
  "dataType" integer NOT NULL DEFAULT 1,
  "deletedAt" timestamptz,
  "createdAt" timestamptz NOT NULL DEFAULT now(),
  "updatedAt" timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "questions_profileId_idx" ON "questions" ("profileId");

CREATE TABLE IF NOT EXISTS "options" (
  "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
  "questionId" uuid NOT NULL,
  "value" varchar NOT NULL,
  "hint" varchar,
  "displayOrder" integer NOT NULL DEFAULT 0,
  "isActive" boolean NOT NULL DEFAULT true,
  "deletedAt" timestamptz,
  "createdAt" timestamptz NOT NULL DEFAULT now(),
  "updatedAt" timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "options_questionId_idx" ON "options" ("questionId");

CREATE TABLE IF NOT EXISTS "socioeconomic_classifications" (
  "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
  "name" varchar NOT NULL,
  "description" varchar,
  "isActive" integer NOT NULL DEFAULT 1,
  "deletedAt" timestamptz,
  "createdAt" timestamptz NOT NULL DEFAULT now(),
  "updatedAt" timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "sec_questions" (
  "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
  "socioeconomicclassificationid" uuid NOT NULL,
  "questionId" uuid NOT NULL,
  "operand" integer NOT NULL DEFAULT 1,
  "optionIds" text,
  "deletedAt" timestamptz,
  "createdAt" timestamptz NOT NULL DEFAULT now(),
  "updatedAt" timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "sec_questions_category_idx" ON "sec_questions" ("socioeconomicclassificationid");

-- ------------------------------------------------------ surveys & blacklist --
CREATE TABLE IF NOT EXISTS "surveys" (
  "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
  "name" varchar NOT NULL,
  "company" varchar,
  "client" varchar,
  "description" text,
  "description_one" text,
  "description_two" text,
  "description_three" text,
  "description_four" text,
  "disclaimer" text,
  "country" varchar,
  "colorcode" varchar,
  "isActive" boolean NOT NULL DEFAULT true,
  "url" varchar,
  "ceggPoints" integer NOT NULL DEFAULT 0,
  "publishDate" timestamptz,
  "expiryDate" timestamptz,
  "closeDate" timestamptz,
  "userLimitCutoff" integer NOT NULL DEFAULT 0,
  "userLimitCommitted" integer NOT NULL DEFAULT 0,
  "surveyType" varchar NOT NULL DEFAULT 'Open',
  "pointAllocationType" varchar NOT NULL DEFAULT 'Manual',
  "surveyLength" integer NOT NULL DEFAULT 0,
  "companyLogo" varchar,
  "outlierCutoffTime" integer NOT NULL DEFAULT 0,
  "costPerInterview" double precision NOT NULL DEFAULT 0,
  "minimumInterviewDuration" integer NOT NULL DEFAULT 0,
  "useUniqueLinks" boolean NOT NULL DEFAULT false,
  "ipUnique" boolean NOT NULL DEFAULT false,
  "isPaused" boolean NOT NULL DEFAULT false,
  "surveyUrlIdentifier" varchar,
  "legacyId" integer,
  "deletedAt" timestamptz,
  "createdAt" timestamptz NOT NULL DEFAULT now(),
  "updatedAt" timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "survey_blacklist_entities" (
  "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
  "surveyId" uuid NOT NULL,
  "blacklistSurveyId" uuid NOT NULL,
  "createdAt" timestamptz NOT NULL DEFAULT now(),
  "updatedAt" timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "survey_blacklist_entities_surveyId_idx" ON "survey_blacklist_entities" ("surveyId");

-- ---------------------------------------------------------------------------
-- Example data: run `npm run db:seed` (or let the server auto-seed on first
-- start with SEED_DEMO_DATA=true) instead of inserting SQL rows by hand.
-- ---------------------------------------------------------------------------
