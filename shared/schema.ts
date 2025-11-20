import { sql, relations } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  text,
  timestamp,
  varchar,
  boolean,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table - Required for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table - Required for Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ many }) => ({
  classesTeaching: many(classes),
  memberships: many(classMemberships),
  posts: many(posts),
}));

export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

// Classes table
export const classes = pgTable("classes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  teacherId: varchar("teacher_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  classCode: varchar("class_code", { length: 6 }).notNull().unique(),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const classesRelations = relations(classes, ({ one, many }) => ({
  teacher: one(users, {
    fields: [classes.teacherId],
    references: [users.id],
  }),
  memberships: many(classMemberships),
  posts: many(posts),
}));

export const insertClassSchema = createInsertSchema(classes).omit({
  id: true,
  teacherId: true,
  classCode: true,
  createdAt: true,
});

export type InsertClass = z.infer<typeof insertClassSchema>;
export type Class = typeof classes.$inferSelect;

// Class Memberships table (joins users to classes)
export const classMemberships = pgTable("class_memberships", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  classId: varchar("class_id").notNull().references(() => classes.id, { onDelete: 'cascade' }),
  role: varchar("role", { length: 20 }).notNull(), // 'teacher' or 'student'
  joinedAt: timestamp("joined_at").defaultNow().notNull(),
});

export const classMembershipsRelations = relations(classMemberships, ({ one }) => ({
  user: one(users, {
    fields: [classMemberships.userId],
    references: [users.id],
  }),
  class: one(classes, {
    fields: [classMemberships.classId],
    references: [classes.id],
  }),
}));

export type ClassMembership = typeof classMemberships.$inferSelect;

// Posts table
export const posts = pgTable("posts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  classId: varchar("class_id").notNull().references(() => classes.id, { onDelete: 'cascade' }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  content: text("content").notNull(),
  youtubeUrl: text("youtube_url"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const postsRelations = relations(posts, ({ one }) => ({
  class: one(classes, {
    fields: [posts.classId],
    references: [classes.id],
  }),
  user: one(users, {
    fields: [posts.userId],
    references: [users.id],
  }),
}));

export const insertPostSchema = createInsertSchema(posts).omit({
  id: true,
  userId: true,
  createdAt: true,
}).extend({
  content: z.string().min(1, "Message cannot be empty").max(5000, "Message is too long"),
  youtubeUrl: z.union([z.literal(""), z.string().url("Invalid YouTube URL")]).optional(),
});

export type InsertPost = z.infer<typeof insertPostSchema>;
export type Post = typeof posts.$inferSelect;

// Extended types with relations
export type PostWithUser = Post & {
  user: User;
};

export type ClassWithDetails = Class & {
  teacher: User;
  memberships: ClassMembership[];
  _count?: {
    memberships: number;
    posts: number;
  };
};
