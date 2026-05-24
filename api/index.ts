import express from "express";

interface Session {
  id: string;
  name: string;
  page2Message: string;
  page3Message: string;
  pageReached: number;
  timestamp: string;
}

// NOTE: On Vercel (Serverless), this array will reset frequently.
// For true persistence, a database like Firestore would be needed.
const sessions: Session[] = [];

const app = express();
app.use(express.json());

// Simple Auth Middleware
const adminAuth = (req: any, res: any, next: any) => {
  const password = req.headers['x-admin-password']?.trim();
  const secret = (process.env.ADMIN_PASSWORD || 'love123').trim();
  
  if (password === secret) {
    next();
  } else {
    res.status(401).json({ error: "Unauthorized" });
  }
};

app.get("/api/sessions", adminAuth, (req, res) => {
  res.json(sessions);
});

app.post("/api/sessions", (req, res) => {
  const { id, name, page2Message, page3Message, pageReached } = req.body;
  const existingIndex = sessions.findIndex(s => s.id === id);
  const timestamp = new Date().toISOString();

  if (existingIndex > -1) {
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

export default app;
