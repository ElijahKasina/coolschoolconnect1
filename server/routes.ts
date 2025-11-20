import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertClassSchema, insertPostSchema } from "@shared/schema";
import { fromZodError } from "zod-validation-error";

export async function registerRoutes(app: Express): Promise<Server> {
  await setupAuth(app);

  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  app.get('/api/classes', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const classes = await storage.getUserClasses(userId);
      res.json(classes);
    } catch (error) {
      console.error("Error fetching classes:", error);
      res.status(500).json({ message: "Failed to fetch classes" });
    }
  });

  app.post('/api/classes', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const result = insertClassSchema.safeParse(req.body);
      
      if (!result.success) {
        const error = fromZodError(result.error);
        return res.status(400).json({ message: error.message });
      }

      const newClass = await storage.createClass(userId, result.data);
      res.json(newClass);
    } catch (error) {
      console.error("Error creating class:", error);
      res.status(500).json({ message: "Failed to create class" });
    }
  });

  app.get('/api/classes/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const classId = req.params.id;
      
      const isMember = await storage.isUserInClass(userId, classId);
      if (!isMember) {
        return res.status(403).json({ message: "You are not a member of this class" });
      }

      const classData = await storage.getClass(classId);
      if (!classData) {
        return res.status(404).json({ message: "Class not found" });
      }

      res.json(classData);
    } catch (error) {
      console.error("Error fetching class:", error);
      res.status(500).json({ message: "Failed to fetch class" });
    }
  });

  app.post('/api/classes/:code/join', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const classCode = req.params.code.toUpperCase();

      const membership = await storage.joinClass(userId, classCode);
      res.json(membership);
    } catch (error: any) {
      console.error("Error joining class:", error);
      if (error.message === "Class not found") {
        return res.status(404).json({ message: "Class not found" });
      }
      if (error.message === "Already a member of this class") {
        return res.status(400).json({ message: "Already a member of this class" });
      }
      res.status(500).json({ message: "Failed to join class" });
    }
  });

  app.get('/api/classes/:id/posts', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const classId = req.params.id;

      const isMember = await storage.isUserInClass(userId, classId);
      if (!isMember) {
        return res.status(403).json({ message: "You are not a member of this class" });
      }

      const posts = await storage.getClassPosts(classId);
      res.json(posts);
    } catch (error) {
      console.error("Error fetching posts:", error);
      res.status(500).json({ message: "Failed to fetch posts" });
    }
  });

  app.post('/api/classes/:id/posts', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const classId = req.params.id;

      const result = insertPostSchema.safeParse({ ...req.body, classId });
      
      if (!result.success) {
        const error = fromZodError(result.error);
        return res.status(400).json({ message: error.message });
      }

      const post = await storage.createPost(userId, result.data);
      res.json(post);
    } catch (error: any) {
      console.error("Error creating post:", error);
      if (error.message === "You must be a member of the class to post") {
        return res.status(403).json({ message: error.message });
      }
      res.status(500).json({ message: "Failed to create post" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
