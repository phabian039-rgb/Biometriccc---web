import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import crypto from "crypto";

const app = express();
app.use(express.json());

// Fix __dirname for ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Serve frontend
app.use(express.static(path.join(__dirname, "public")));

// ------------------ DATABASE MOCK ------------------
let attendance = [];
let users = {}; // store registration challenges

// ------------------ FUNCTIONS ----------------------
const generateChallenge = () => crypto.randomBytes(32).toString("base64");

// ------------------ WEB AUTHN REGISTER ------------------
app.post("/register", (req, res) => {
  const { userId } = req.body;
  if (!userId) return res.status(400).json({ message: "userId required" });

  const challenge = generateChallenge();
  users[userId] = { challenge };

  res.json({
    publicKey: {
      challenge: Buffer.from(challenge, "base64"),
      rp: { 
        name: "CS Attendance System",
        id: "YOUR-RENDER-DOMAIN.onrender.com"   // <-- REPLACE with your Render domain
      },
      user: {
        id: Buffer.from(userId),
        name: `${userId}@school.com`,
        displayName: userId,
      },
      pubKeyCredParams: [{ alg: -7, type: "public-key" }],
      authenticatorSelection: { authenticatorAttachment: "platform" },
      timeout: 60000,
    },
  });
});

// ------------------ ATTENDANCE SCAN ------------------
app.post("/scan", (req, res) => {
  const { student } = req.body;

  if (!student) return res.status(400).json({ message: "Student not provided" });

  const record = { student, time: new Date().toLocaleString() };
  attendance.push(record);

  console.log("Attendance Recorded:", record);
  res.json({ message: "Attendance recorded", record });
});

// ------------------ VIEW ATTENDANCE ------------------
app.get("/attendance", (req, res) => {
  res.json(attendance);
});

// ------------------ START SERVER (Render Compatible) ------------------
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

