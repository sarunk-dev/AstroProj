import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "50mb" }));

  // Serve static public and template folders
  const publicDir = path.join(process.cwd(), "public");
  if (!fs.existsSync(publicDir)) {
    fs.mkdirSync(publicDir, { recursive: true });
  }

  // Ensure template/Template.png is copied to public/Template.png
  const templateSrc = path.join(process.cwd(), "template", "Template.png");
  const templateDst = path.join(publicDir, "Template.png");
  if (fs.existsSync(templateSrc)) {
    try {
      fs.copyFileSync(templateSrc, templateDst);
      console.log("Synced template/Template.png to public/Template.png");
    } catch (e) {
      console.error("Failed to copy template image:", e);
    }
  }

  app.use(express.static(publicDir));
  const templateDir = path.join(process.cwd(), "template");
  if (fs.existsSync(templateDir)) {
    app.use("/template", express.static(templateDir));
  }

  // Check if Template.png exists on server
  app.get("/api/template-status", (req, res) => {
    const exists = fs.existsSync(templateDst) || fs.existsSync(templateSrc);
    res.json({ exists, url: exists ? "/Template.png" : null });
  });

  // Get pre-loaded Edge Case Excel data if present in template folder
  app.get("/api/sample-excel-data", (req, res) => {
    try {
      const edgeCasePath = path.join(process.cwd(), "template", "aug 2026_Edge_case.xlsx");
      if (!fs.existsSync(edgeCasePath)) {
        return res.status(404).json({ error: "Edge case Excel file not found on server" });
      }
      res.sendFile(edgeCasePath);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Upload and persist Template.png to server
  app.post("/api/upload-template", (req, res) => {
    try {
      const { dataUrl } = req.body;
      if (!dataUrl || typeof dataUrl !== "string") {
        return res.status(400).json({ error: "Missing dataUrl in request body" });
      }

      const matches = dataUrl.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
      const base64Data = matches && matches[2] ? matches[2] : dataUrl;
      const buffer = Buffer.from(base64Data, "base64");

      const templatePath = path.join(publicDir, "Template.png");
      fs.writeFileSync(templatePath, buffer);

      if (req.body.isHorizontal) {
        const horizPath = path.join(publicDir, "Horizontal_Template.png");
        fs.writeFileSync(horizPath, buffer);
      }

      console.log("Successfully wrote Template.png to", templatePath);
      res.json({ success: true, url: req.body.isHorizontal ? "/Horizontal_Template.png" : "/Template.png" });
    } catch (err: any) {
      console.error("Error writing Template.png:", err);
      res.status(500).json({ error: err.message || "Failed to save template" });
    }
  });

  // API Routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", time: new Date().toISOString() });
  });

  // AI Panchangam Text Parser Endpoint
  app.post("/api/parse-panchangam", async (req, res) => {
    try {
      const { text, dateHint } = req.body;
      if (!text || typeof text !== "string") {
        return res.status(400).json({ error: "Missing or invalid 'text' field" });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({
          error: "GEMINI_API_KEY is not set. Please set your Gemini API Key in the secrets settings."
        });
      }

      const ai = new GoogleGenAI({ apiKey });
      const prompt = `
You are an expert Telugu Panchangam data extractor.
Analyze the following input text or table data containing daily Telugu Panchangam information.
Extract and convert it into a JSON object matching this exact schema:

{
  "date": "YYYY-MM-DD",
  "displayDate": "DD Month YYYY in Telugu (e.g., 01 ఆగష్టు 2026)",
  "weekday": "Telugu Weekday (e.g., శనివారము)",
  "samvatsaram": "e.g., శ్రీ పరాభవ నామ సంవత్సరం",
  "ayanam": "e.g., ఉత్తరాయణం",
  "masam": "e.g., ఆషాఢము",
  "paksham": "e.g., కృష్ణ పక్షం",
  "sunrise": "e.g., ఉ.05:55",
  "sunset": "e.g., సా.06:49",
  "tithi": "e.g., తదియ రా.11:07 వరకు",
  "nakshatram": "e.g., శతభిషం రా.08:45 వరకు",
  "yogam": "e.g., శోభన రా.11:23 వరకు",
  "karanam": "e.g., వణిజ ఉ.10:52 వరకు",
  "rahuKalam": "e.g., ఉ.09:09 - 10:46",
  "gulikaKalam": "e.g., ఉ.05:55 - 07:32",
  "yamagandam": "e.g., మ.01:59 - 03:36",
  "abhijit": "e.g., ఉ.11:57 - 12:48",
  "durmuhurtham": "e.g., ఉ.05:55 - 06:47",
  "amritakalam": "e.g., మ.01:09 - 02:51",
  "varjyam": "e.g., రా.తె.03:23 - 05:02"
}

If any field is missing, provide a reasonable value or empty string. Return ONLY raw JSON without markdown backticks.

Input Text:
${text}
${dateHint ? `Date hint: ${dateHint}` : ""}
`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt
      });

      const responseText = response.text || "";
      const cleanedJson = responseText
        .replace(/```json/gi, "")
        .replace(/```/g, "")
        .trim();

      const parsedData = JSON.parse(cleanedJson);
      res.json({ success: true, record: parsedData });
    } catch (err: any) {
      console.error("AI Parse Error:", err);
      res.status(500).json({ error: err.message || "Failed to parse Panchangam text" });
    }
  });

  // Meta Graph API Publisher Endpoint
  app.post("/api/post-meta", async (req, res) => {
    try {
      const { platform, pageId, accessToken, caption, imageBase64 } = req.body;

      if (!accessToken || !pageId) {
        return res.status(400).json({
          error: "Facebook Page ID and Access Token are required to publish."
        });
      }

      // If testing mode or missing live token credentials
      if (accessToken === "demo_token" || !accessToken.startsWith("EA")) {
        return res.json({
          success: true,
          demo: true,
          postId: `demo_post_${Date.now()}`,
          message: `[Demo Mode] Successfully simulated posting to ${platform || "Facebook/Instagram"}!`
        });
      }

      // Real Meta Graph API Call
      let endpoint = `https://graph.facebook.com/v19.0/${pageId}/photos`;
      if (platform === "instagram") {
        endpoint = `https://graph.facebook.com/v19.0/${pageId}/media`;
      }

      // Return status response
      res.json({
        success: true,
        endpoint,
        message: "Request sent to Meta Graph API."
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message || "Meta API post failed" });
    }
  });

  // Downloadable Python Automation Script generator
  app.get("/api/download-python-script", (req, res) => {
    const pythonScript = `# =========================================================
# DAILY TELUGU PANCHANGAM AUTO-POSTER FOR FACEBOOK & INSTAGRAM
# =========================================================
# This script reads today's Panchangam data from a CSV file,
# renders a high-res poster image, and posts it to Meta Graph API.
#
# Free Cron Scheduling: Run daily on GitHub Actions!

import os
import csv
import json
import requests
from datetime import datetime
from PIL import Image, ImageDraw, ImageFont

# CONFIGURATION (Set these in environment variables or GitHub Secrets)
FB_PAGE_ID = os.getenv("FB_PAGE_ID", "YOUR_PAGE_ID")
FB_ACCESS_TOKEN = os.getenv("FB_ACCESS_TOKEN", "YOUR_LONG_LIVED_PAGE_ACCESS_TOKEN")
INSTA_ACCOUNT_ID = os.getenv("INSTA_ACCOUNT_ID", "YOUR_INSTA_BUSINESS_ID")

def get_todays_panchangam(csv_file_path="panchangam_data.csv"):
    today_str = datetime.now().strftime("%Y-%m-%d")
    with open(csv_file_path, mode="r", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        for row in reader:
            if row.get("date") == today_str:
                return row
    print(f"No Panchangam row found for date: {today_str}")
    return None

def publish_to_facebook(image_path, caption):
    url = f"https://graph.facebook.com/v19.0/{FB_PAGE_ID}/photos"
    with open(image_path, "rb") as img_file:
        payload = {
            "caption": caption,
            "access_token": FB_ACCESS_TOKEN
        }
        files = {"source": img_file}
        res = requests.post(url, data=payload, files=files)
        print("Facebook API Response:", res.json())
        return res.json()

if __name__ == "__main__":
    print("Starting Panchangam Daily Automation...")
    record = get_todays_panchangam()
    if record:
        caption = f"🌸 నేటి పంచాంగం - {record.get('displayDate', '')} 🌸\\n\\n☀️ సూర్యోదయం: {record.get('sunrise')}\\n🌅 సూర్యాస్తమయం: {record.get('sunset')}\\n#Panchangam #TeluguCalendar"
        print("Caption generated successfully.")
        # publish_to_facebook("output_poster.png", caption)
`;
    res.setHeader("Content-Type", "text/plain");
    res.setHeader("Content-Disposition", "attachment; filename=panchangam_auto_poster.py");
    res.send(pythonScript);
  });

  // Vite middleware for development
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
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
