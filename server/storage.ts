import {
  users,
  classes,
  classMemberships,
  posts,
  type User,
  type UpsertUser,
  type Class,
  type InsertClass,
  type ClassMembership,
  type Post,
  type InsertPost,
  type ClassWithDetails,
  type PostWithUser,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, sql } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  createClass(teacherId: string, classData: InsertClass): Promise<Class>;
  getClass(id: string): Promise<ClassWithDetails | undefined>;
  getClassByCode(code: string): Promise<Class | undefined>;
  getUserClasses(userId: string): Promise<ClassWithDetails[]>;
  
  joinClass(userId: string, classCode: string): Promise<ClassMembership>;
  isUserInClass(userId: string, classId: string): Promise<boolean>;
  
  createPost(userId: string, postData: InsertPost): Promise<Post>;
  getClassPosts(classId: string): Promise<PostWithUser[]>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async createClass(teacherId: string, classData: InsertClass): Promise<Class> {
    const classCode = this.generateClassCode();
    
    const [newClass] = await db
      .insert(classes)
      .values({
        ...classData,
        teacherId,
        classCode,
      })
      .returning();

    await db.insert(classMemberships).values({
      userId: teacherId,
      classId: newClass.id,
      role: 'teacher',
    });

    return newClass;
  }

  async getClass(id: string): Promise<ClassWithDetails | undefined> {
    const [classData] = await db
      .select({
        id: classes.id,
        name: classes.name,
        teacherId: classes.teacherId,
        classCode: classes.classCode,
        description: classes.description,
        createdAt: classes.createdAt,
        teacher: users,
        memberCount: sql<number>`cast(count(distinct ${classMemberships.id}) as int)`,
        postCount: sql<number>`cast(count(distinct ${posts.id}) as int)`,
      })
      .from(classes)
      .innerJoin(users, eq(classes.teacherId, users.id))
      .leftJoin(classMemberships, eq(classMemberships.classId, classes.id))
      .leftJoin(posts, eq(posts.classId, classes.id))
      .where(eq(classes.id, id))
      .groupBy(classes.id, users.id);

    if (!classData) return undefined;

    return {
      id: classData.id,
      name: classData.name,
      teacherId: classData.teacherId,
      classCode: classData.classCode,
      description: classData.description,
      createdAt: classData.createdAt,
      teacher: classData.teacher,
      memberships: [],
      _count: {
        memberships: classData.memberCount,
        posts: classData.postCount,
      },
    };
  }

  async getClassByCode(code: string): Promise<Class | undefined> {
    const [classData] = await db.select().from(classes).where(eq(classes.classCode, code));
    return classData;
  }

  async getUserClasses(userId: string): Promise<ClassWithDetails[]> {
    const userClassIds = await db
      .select({ classId: classMemberships.classId })
      .from(classMemberships)
      .where(eq(classMemberships.userId, userId));

    if (userClassIds.length === 0) return [];

    const classIds = userClassIds.map(c => c.classId);

    const classesData = await db
      .select({
        id: classes.id,
        name: classes.name,
        teacherId: classes.teacherId,
        classCode: classes.classCode,
        description: classes.description,
        createdAt: classes.createdAt,
        teacher: users,
        memberCount: sql<number>`cast(count(distinct ${classMemberships.id}) as int)`,
        postCount: sql<number>`cast(count(distinct ${posts.id}) as int)`,
      })
      .from(classes)
      .innerJoin(users, eq(classes.teacherId, users.id))
      .leftJoin(classMemberships, eq(classMemberships.classId, classes.id))
      .leftJoin(posts, eq(posts.classId, classes.id))
      .where(sql`${classes.id} IN (${sql.join(classIds.map(id => sql`${id}`), sql`, `)})`)
      .groupBy(classes.id, users.id)
      .orderBy(desc(classes.createdAt));

    return classesData.map(c => ({
      id: c.id,
      name: c.name,
      teacherId: c.teacherId,
      classCode: c.classCode,
      description: c.description,
      createdAt: c.createdAt,
      teacher: c.teacher,
      memberships: [],
      _count: {
        memberships: c.memberCount,
        posts: c.postCount,
      },
    }));
  }

  async joinClass(userId: string, classCode: string): Promise<ClassMembership> {
    const classData = await this.getClassByCode(classCode);
    if (!classData) {
      throw new Error("Class not found");
    }

    const alreadyMember = await this.isUserInClass(userId, classData.id);
    if (alreadyMember) {
      throw new Error("Already a member of this class");
    }

    const [membership] = await db
      .insert(classMemberships)
      .values({
        userId,
        classId: classData.id,
        role: 'student',
      })
      .returning();

    return membership;
  }

  async isUserInClass(userId: string, classId: string): Promise<boolean> {
    const [membership] = await db
      .select()
      .from(classMemberships)
      .where(
        and(
          eq(classMemberships.userId, userId),
          eq(classMemberships.classId, classId)
        )
      );
    return !!membership;
  }

  async createPost(userId: string, postData: InsertPost): Promise<Post> {
    const isMember = await this.isUserInClass(userId, postData.classId);
    if (!isMember) {
      throw new Error("You must be a member of the class to post");
    }

    const [post] = await db
      .insert(posts)
      .values({
        ...postData,
        userId,
      })
      .returning();

    return post;
  }

  async getClassPosts(classId: string): Promise<PostWithUser[]> {
    const postsData = await db
      .select({
        post: posts,
        user: users,
      })
      .from(posts)
      .innerJoin(users, eq(posts.userId, users.id))
      .where(eq(posts.classId, classId))
      .orderBy(desc(posts.createdAt));

    return postsData.map(p => ({
      ...p.post,
      user: p.user,
    }));
  }

  private generateClassCode(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  }
}

export const storage = new DatabaseStorage();
