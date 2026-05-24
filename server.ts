import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

interface Session {
  id: string;
  name: string;
  page2Message: string;
  page3Message: string;
  pageReached: number;
  timestamp: string;
}

const sessions: Session[] = [];

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Simple Auth Middleware
  const adminAuth = (req: any, res: any, next: any) => {
    const password = req.headers['x-admin-password']?.trim();
    // Default to 'love123' if not set in env
    const secret = (process.env.ADMIN_PASSWORD || 'love123').trim();
    
    if (password === secret) {
      next();
    } else {
      res.status(401).json({ error: "Unauthorized" });
    }
  };

  // API Routes
  app.get("/api/sessions", adminAuth, (req, res) => {
    console.log(`[Admin] Fetching ${sessions.length} sessions`);
    res.json(sessions);
  });

  app.post("/api/sessions", (req, res) => {
    const { id, name, page2Message, page3Message, pageReached } = req.body;
    
    const existingIndex = sessions.findIndex(s => s.id === id);
    const timestamp = new Date().toISOString();

    if (existingIndex > -1) {
      console.log(`[Activity] Updating session: ${name || sessions[existingIndex].name} - Page: ${pageReached}`);
      sessions[existingIndex] = {
        ...sessions[existingIndex],
        ...(name && { name }),
        ...(page2Message !== undefined && { page2Message }),
        ...(page3Message !== undefined && { page3Message }),
        ...(pageReached && { pageReached }),
        timestamp
      };
      res.json(sessions[existingIndex]);
    } else {
      console.log(`[Activity] New session started: ${name || "Guest"}`);
      const newSession: Session = {
        id: id || Math.random().toString(36).substring(7),
        name: name || "Guest",
        page2Message: page2Message || "",
        page3Message: page3Message || "",
        pageReached: pageReached || 1,
        timestamp
      };
      sessions.push(newSession);
      res.json(newSession);
    }
  });

  app.delete("/api/sessions/:id", adminAuth, (req, res) => {
    const { id } = req.params;
    const index = sessions.findIndex(s => s.id === id);
    if (index > -1) {
      sessions.splice(index, 1);
      res.json({ success: true });
    } else {
      res.status(404).json({ error: "Not found" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
