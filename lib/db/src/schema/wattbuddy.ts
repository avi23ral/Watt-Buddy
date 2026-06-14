import { sql } from "drizzle-orm";
import {
  boolean,
  index,
  integer,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import { usersTable } from "./auth";

export const householdsTable = pgTable(
  "households",
  {
    id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
    userId: varchar("user_id")
      .notNull()
      .references(() => usersTable.id, { onDelete: "cascade" }),
    suburb: varchar("suburb", { length: 100 }).notNull(),
    province: varchar("province", { length: 40 }).notNull(),
    monthlyConsumptionKwh: numeric("monthly_consumption_kwh", { precision: 8, scale: 2 }).notNull(),
    solarKw: numeric("solar_kw", { precision: 6, scale: 2 }).notNull().default("0"),
    batteryKwh: numeric("battery_kwh", { precision: 6, scale: 2 }).notNull().default("0"),
    tariff: varchar("tariff", { length: 24 }).notNull().default("homeflex"),
    startingProfile: varchar("starting_profile", { length: 40 }).notNull(),
    simSeed: integer("sim_seed").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [uniqueIndex("households_user_id_unique").on(t.userId)],
);

export type Household = typeof householdsTable.$inferSelect;
export type InsertHousehold = typeof householdsTable.$inferInsert;

export const capabilitiesTable = pgTable("capabilities", {
  householdId: varchar("household_id")
    .primaryKey()
    .references(() => householdsTable.id, { onDelete: "cascade" }),
  eskomAccount: boolean("eskom_account").notNull().default(false),
  smartMeter: boolean("smart_meter").notNull().default(false),
  solar: boolean("solar").notNull().default(false),
  sseg: boolean("sseg").notNull().default(false),
  battery: boolean("battery").notNull().default(false),
  dispatchableInverter: boolean("dispatchable_inverter").notNull().default(false),
  vpp: boolean("vpp").notNull().default(false),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export type Capabilities = typeof capabilitiesTable.$inferSelect;
export type InsertCapabilities = typeof capabilitiesTable.$inferInsert;

export const gateEventsTable = pgTable(
  "gate_events",
  {
    id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
    householdId: varchar("household_id")
      .notNull()
      .references(() => householdsTable.id, { onDelete: "cascade" }),
    gate: varchar("gate", { length: 40 }).notNull(),
    payload: jsonb("payload").notNull(),
    occurredAt: timestamp("occurred_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("gate_events_household_idx").on(t.householdId)],
);

export type GateEvent = typeof gateEventsTable.$inferSelect;
export type InsertGateEvent = typeof gateEventsTable.$inferInsert;

export const pointsLedgerTable = pgTable(
  "points_ledger",
  {
    id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
    householdId: varchar("household_id")
      .notNull()
      .references(() => householdsTable.id, { onDelete: "cascade" }),
    source: varchar("source", { length: 24 }).notNull(),
    label: text("label").notNull(),
    points: integer("points").notNull(),
    kwh: numeric("kwh", { precision: 10, scale: 3 }),
    zarValue: numeric("zar_value", { precision: 10, scale: 2 }),
    occurredAt: timestamp("occurred_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("points_ledger_household_idx").on(t.householdId, t.occurredAt)],
);

export type PointsEvent = typeof pointsLedgerTable.$inferSelect;
export type InsertPointsEvent = typeof pointsLedgerTable.$inferInsert;

export const streaksTable = pgTable(
  "streaks",
  {
    householdId: varchar("household_id")
      .notNull()
      .references(() => householdsTable.id, { onDelete: "cascade" }),
    kind: varchar("kind", { length: 24 }).notNull(),
    current: integer("current").notNull().default(0),
    longest: integer("longest").notNull().default(0),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [uniqueIndex("streaks_household_kind_unique").on(t.householdId, t.kind)],
);

export type Streak = typeof streaksTable.$inferSelect;
export type InsertStreak = typeof streaksTable.$inferInsert;

export const referralsTable = pgTable(
  "referrals",
  {
    id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
    code: varchar("code", { length: 16 }).notNull(),
    ownerUserId: varchar("owner_user_id")
      .notNull()
      .references(() => usersTable.id, { onDelete: "cascade" }),
    referredUserId: varchar("referred_user_id").references(() => usersTable.id, {
      onDelete: "set null",
    }),
    status: varchar("status", { length: 16 }).notNull().default("pending"),
    creditedZar: numeric("credited_zar", { precision: 10, scale: 2 }),
    creditedAt: timestamp("credited_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("referrals_owner_idx").on(t.ownerUserId),
    uniqueIndex("referrals_referred_user_unique").on(t.referredUserId),
  ],
);

export type Referral = typeof referralsTable.$inferSelect;
export type InsertReferral = typeof referralsTable.$inferInsert;

export const referralCodesTable = pgTable("referral_codes", {
  userId: varchar("user_id")
    .primaryKey()
    .references(() => usersTable.id, { onDelete: "cascade" }),
  code: varchar("code", { length: 16 }).notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type ReferralCode = typeof referralCodesTable.$inferSelect;
export type InsertReferralCode = typeof referralCodesTable.$inferInsert;

export const recommendationsTable = pgTable(
  "recommendations",
  {
    id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
    householdId: varchar("household_id")
      .notNull()
      .references(() => householdsTable.id, { onDelete: "cascade" }),
    targetGate: varchar("target_gate", { length: 40 }).notNull(),
    headline: text("headline").notNull(),
    body: text("body").notNull(),
    estMonthlyUpliftZar: numeric("est_monthly_uplift_zar", { precision: 10, scale: 2 }).notNull(),
    estPaybackMonths: numeric("est_payback_months", { precision: 6, scale: 1 }),
    generatedAt: timestamp("generated_at", { withTimezone: true }).notNull().defaultNow(),
    tierAtGeneration: integer("tier_at_generation").notNull(),
  },
  (t) => [index("recommendations_household_idx").on(t.householdId, t.generatedAt)],
);

export type Recommendation = typeof recommendationsTable.$inferSelect;
export type InsertRecommendation = typeof recommendationsTable.$inferInsert;

export const brainActionsTable = pgTable(
  "brain_actions",
  {
    id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
    householdId: varchar("household_id")
      .notNull()
      .references(() => householdsTable.id, { onDelete: "cascade" }),
    timestamp: timestamp("timestamp", { withTimezone: true }).notNull(),
    actionType: varchar("action_type", { length: 24 }).notNull(),
    actionDetailKwh: numeric("action_detail_kwh", { precision: 10, scale: 3 }),
    resultRand: numeric("result_rand", { precision: 10, scale: 2 }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("brain_actions_household_idx").on(t.householdId, t.timestamp)],
);

export type BrainAction = typeof brainActionsTable.$inferSelect;
export type InsertBrainAction = typeof brainActionsTable.$inferInsert;

export const partnerCategoryEnum = pgEnum("partner_category", [
  "finance",
  "hardware",
  "software",
  "regulatory",
]);

export const partnersTable = pgTable(
  "partners",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    category: partnerCategoryEnum("category").notNull(),
    subCategory: text("sub_category").notNull(),
    oneLiner: text("one_liner").notNull(),
    tierRelevance: integer("tier_relevance").array().notNull(),
    logoSlot: text("logo_slot").notNull(),
    ctaText: text("cta_text").notNull(),
    isAnchor: boolean("is_anchor").notNull().default(false),
    orderInCategory: integer("order_in_category").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    uniqueIndex("partners_name_unique").on(t.name),
    index("partners_category_idx").on(t.category, t.orderInCategory),
  ],
);

export type Partner = typeof partnersTable.$inferSelect;
export type InsertPartner = typeof partnersTable.$inferInsert;

export const partnerIntentsTable = pgTable(
  "partner_intents",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    householdId: varchar("household_id")
      .notNull()
      .references(() => householdsTable.id, { onDelete: "cascade" }),
    partnerId: uuid("partner_id")
      .notNull()
      .references(() => partnersTable.id, { onDelete: "cascade" }),
    intentType: varchar("intent_type", { length: 24 }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("partner_intents_household_idx").on(t.householdId)],
);

export type PartnerIntent = typeof partnerIntentsTable.$inferSelect;
export type InsertPartnerIntent = typeof partnerIntentsTable.$inferInsert;
