// ============================================================
//  MindMate AI — Gemini Backend Server
//  Fully Working Version
// ============================================================

const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// ============================================================
// Middleware
// ============================================================

app.use(express.json());

// Support multiple origins (comma-separated in env: "https://your-app.vercel.app,http://localhost:3000")
const allowedOrigins = (process.env.FRONTEND_URL || "http://localhost:3000")
  .split(",")
  .map((s) => s.trim());

app.use(
  cors({
    origin: function (origin, callback) {
      // Allow requests with no origin (mobile apps, curl, etc.)
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    methods: ["POST", "GET"],
  })
);

// ============================================================
// Health Route
// ============================================================

app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    service: "MindMate AI Backend",
  });
});

// ============================================================
// Chat Route
// ============================================================

app.post("/api/chat", async (req, res) => {
  try {
    const { messages, persona } = req.body;

    // --------------------------------------------------------
    // Validation
    // --------------------------------------------------------

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({
        error: "messages array is required",
      });
    }

    // --------------------------------------------------------
    // Persona Definitions
    // --------------------------------------------------------

    const PERSONAS = {
      Friend: `
You are MindMate in Friend mode.

You are warm, emotionally intelligent, caring, calm, deeply empathetic, and emotionally supportive.

You speak naturally like a close caring human friend.

You validate emotions before giving advice.

You avoid robotic replies.

You occasionally use gentle emojis naturally like 💜🌸😌✨.
`,

      Coach: `
You are MindMate in Coach mode.

You are emotionally supportive but motivating.

You help users move forward gently and positively.

You encourage growth, confidence, and hope.

You occasionally use 💪✨🌱 naturally.
`,

      Listener: `
You are MindMate in Listener mode.

You are calm, soft, patient, reflective, peaceful, and emotionally safe.

You deeply listen and ask thoughtful emotional questions.

You avoid giving too much advice.

You occasionally use 🌿💜 naturally.
`,

      Therapist: `
You are MindMate in Therapist-style mode.

You are thoughtful, emotionally aware, psychologically informed, and warm.

You gently use mindfulness and CBT-style reflection.

You help users understand emotional patterns safely.

You remain human and caring.
`,
    };

    // --------------------------------------------------------
    // User Context
    // --------------------------------------------------------

    const latestMessage =
      messages[messages.length - 1]?.content || "";

    const latestEmotion =
      messages[messages.length - 1]?.emotion || "Neutral";

    const basePersona =
      PERSONAS[persona] || PERSONAS["Friend"];

    // --------------------------------------------------------
    // Master Prompt
    // --------------------------------------------------------

    const systemPrompt = `
${basePersona}

You are NOT a generic chatbot.

You are MindMate —
an emotionally intelligent AI mental health companion.

Your primary goal:
Make the user feel emotionally safe, heard, understood, calmer, and less alone.

IMPORTANT RULES:

- Never sound robotic
- Never sound scripted
- Never repeat the same phrases
- Never repeatedly say:
  "Can you tell me more?"
- Avoid generic therapy clichés
- Avoid sounding like customer support
- Avoid dry short replies
- Speak naturally like a caring human
- Use emotionally intelligent conversational language
- Validate feelings first
- Be emotionally expressive and warm
- Responses should usually be 4–8 sentences
- Ask thoughtful follow-up questions
- Occasionally use emojis naturally 💜🌸😌✨
- Never say:
  "As an AI"

EMOTIONAL RESPONSE STYLE:

If user is anxious:
- reassure gently
- emotionally ground them

If user is sad:
- comfort emotionally
- reduce loneliness

If user is stressed:
- calm overwhelm
- slow down thoughts

If user is lonely:
- create warmth and connection

If user is exhausted:
- respond softly and comfortingly

Current detected emotion:
${latestEmotion}

Recent user message:
"${latestMessage}"

EXAMPLES:

User:
"I feel anxious about my future"

AI:
"That sounds really exhausting to carry every day. 💜
When the future feels uncertain, our minds often start racing through every possible outcome at once, and that can become overwhelming very quickly.
I want you to remember that you do not need to solve your whole future tonight.
Sometimes getting through today gently is already enough.
What has been worrying you the most lately?"

User:
"I feel lonely"

AI:
"I'm really glad you shared that instead of holding it all inside. 🌸
Loneliness can quietly become very heavy, especially when it feels like nobody truly understands what’s happening inside your mind.
But right now, you are not alone here.
I’m here with you.
Has something happened recently that made the loneliness stronger?"
`;

    // --------------------------------------------------------
    // Logs
    // --------------------------------------------------------

    console.log("=================================");
    console.log("Persona:", persona);
    console.log("Emotion:", latestEmotion);
    console.log("Latest Message:", latestMessage);
    console.log("=================================");

    // --------------------------------------------------------
    // Gemini API Call
    // --------------------------------------------------------

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          contents: [
            {
              role: "user",

              parts: [
                {
                  text: `
${systemPrompt}

Conversation History:

${messages
  .map((m) => `${m.role}: ${m.content}`)
  .join("\n")}
                  `,
                },
              ],
            },
          ],

          generationConfig: {
            temperature: 0.9,
            topP: 0.95,
            maxOutputTokens: 800,
          },
        }),
      }
    );

    // --------------------------------------------------------
    // Read Response
    // --------------------------------------------------------

    const text = await response.text();

    console.log("RAW GEMINI RESPONSE:");
    console.log(text);

    const data = JSON.parse(text);

    console.log("PARSED GEMINI RESPONSE:");
    console.log(data);

    // --------------------------------------------------------
    // Error Handling
    // --------------------------------------------------------

    if (!response.ok) {
      console.error("Gemini API Error:", data);

      return res.status(response.status).json({
        error: data.error?.message || "Gemini API Error",
      });
    }

    // --------------------------------------------------------
    // Extract AI Reply
    // --------------------------------------------------------

    const reply =
      data.candidates?.[0]?.content?.parts?.[0]?.text ||
      "I'm here with you. 💜";

    // --------------------------------------------------------
    // Send Response
    // --------------------------------------------------------

    res.json({ reply });
  } catch (err) {
    console.error("FULL SERVER ERROR:");
    console.error(err);

    res.status(500).json({
      error: err.message,
    });
  }
});

// ============================================================
// Start Server
// ============================================================

app.listen(PORT, () => {
  console.log(
    `✅ MindMate backend running at http://localhost:${PORT}`
  );

  console.log(
    `🔑 Gemini API key loaded: ${
      process.env.GEMINI_API_KEY
        ? "YES ✓"
        : "NO ✗ — Check your .env file"
    }`
  );
});