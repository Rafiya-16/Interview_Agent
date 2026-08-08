import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { handleInterviewRequest, getSession, getAllSessions } from "./server/interviewEngine";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "10mb" }));

  // API ROUTE 1: Health Check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // API ROUTE 2: Candidates Endpoint
  app.get("/api/candidates", (req, res) => {
    try {
      const filePath = path.join(process.cwd(), "data", "candidates.json");
      if (fs.existsSync(filePath)) {
        const raw = fs.readFileSync(filePath, "utf-8");
        return res.json(JSON.parse(raw));
      }
      return res.status(404).json({ error: "candidates.json not found" });
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  });

  // API ROUTE 3: Curriculum Endpoint
  app.get("/api/curriculum", (req, res) => {
    try {
      const filePath = path.join(process.cwd(), "data", "curriculum.json");
      if (fs.existsSync(filePath)) {
        const raw = fs.readFileSync(filePath, "utf-8");
        return res.json(JSON.parse(raw));
      }
      return res.status(404).json({ error: "curriculum.json not found" });
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  });

  // API ROUTE 4: Session Inspection
  app.get("/api/session/:sessionId", (req, res) => {
    const { sessionId } = req.params;
    const session = getSession(sessionId);
    if (!session) {
      return res.status(404).json({ error: "Session not found" });
    }
    return res.json(session);
  });

  // API ROUTE 5: List All Sessions
  app.get("/api/sessions", (req, res) => {
    return res.json(getAllSessions());
  });

  // AUTHORITATIVE PRIMARY ENDPOINT: POST /api/interview
  app.post("/api/interview", async (req, res) => {
    try {
      const { sessionId, candidate, message } = req.body || {};

      if (!sessionId) {
        return res.status(400).json({ error: "sessionId is required" });
      }

      const response = await handleInterviewRequest({
        sessionId,
        candidate,
        message,
      });

      return res.json(response);
    } catch (error: any) {
      console.error("Error handling /api/interview:", error);
      return res.status(500).json({
        error: "Internal Server Error in Interview Engine",
        details: error?.message || String(error),
      });
    }
  });

  // VITE DEVELOPMENT OR PRODUCTION STATIC SERVING
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`AI Interview Agent server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
