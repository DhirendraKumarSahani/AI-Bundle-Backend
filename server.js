const express = require("express");
const cors = require("cors");
const Groq = require("groq-sdk");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "AI Bundle Backend Running with Groq"
  });
});

app.post("/recommend", async (req, res) => {
  try {
    const { title, description } = req.body;

    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        {
          role: "user",
          content: `
You are a fitness supplement recommendation engine.

Current Product:
${title}

Description:
${description}

Recommend 3 complementary fitness products.

Return ONLY valid JSON in this format:

{
  "products": [
    "Product 1",
    "Product 2",
    "Product 3"
  ],
  "reason": "Short explanation why these products are recommended"
}

Example:

{
  "products": [
    "Whey Protein",
    "Shaker Bottle",
    "Peanut Butter"
  ],
  "reason": "Creatine users often combine these products to improve strength, recovery and daily protein intake."
}
          `
        }
      ],
      temperature: 0.3
    });

    const aiResponse =
      completion.choices[0].message.content;

    res.json({
      success: true,
      recommendations : aiResponse
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

app.listen(process.env.PORT || 3000, () => {
  console.log(`Server running on port ${process.env.PORT || 3000}`);
  console.log(
    "GROQ KEY LOADED:",
    process.env.GROQ_API_KEY ? "YES" : "NO"
  );
});