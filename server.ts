import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

const INTRO_SCRIPT_TEXT =
  'স্বাগতম স্পেশাল ইংলিশ কোচিং সেন্টারে — শিক্ষা, প্রগতি ও সাফল্যের বিশ্বস্ত ঠিকানা। এখানে এইচএসসি প্রথম ও দ্বিতীয় বর্ষের আইসিটি ও ইংরেজি এবং ষষ্ঠ থেকে দশম শ্রেণির সকল বিষয়ে শতভাগ পাশের নিশ্চয়তায় পাঠদান করা হয়। প্রতি ব্যাচে মাত্র বিশ জন শিক্ষার্থী, নতুন ব্যাচ শুরু পহেলা জানুয়ারী। চতুর বাড়িয়া বাজার, শালিখা, মাগুরা। যোগাযোগ করুন: 0 1 5 7 1, 2 3 6, 6 9 7।';

let ttsAiClient: GoogleGenAI | null = null;
function getTtsClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  if (!ttsAiClient) {
    ttsAiClient = new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return ttsAiClient;
}

let cachedVoiceBase64: string | null = null;

async function startServer() {
  const app = express();
  app.use(express.json());

  app.post('/api/intro-voice', async (_req, res) => {
    try {
      if (cachedVoiceBase64) {
        res.json({
          audioBase64: cachedVoiceBase64,
          mimeType: 'audio/wav',
          cached: true,
        });
        return;
      }

      const ttsAi = getTtsClient();
      if (!ttsAi) {
        res.status(503).json({
          error:
            'GEMINI_API_KEY সেট করা নেই। অনুগ্রহ করে Settings > Secrets থেকে API Key যোগ করুন।',
        });
        return;
      }

      const response = await ttsAi.models.generateContent({
        model: 'gemini-3.8-flash-lite-tts',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: INTRO_SCRIPT_TEXT,
                speechMetadata: {
                  style:
                    'Warm, clear, inspiring Bangladeshi academy narrator speaking naturally in Bengali',
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: {
                voiceName: 'Kore',
              },
            },
          },
        },
      });

      const base64Audio =
        response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

      if (!base64Audio) {
        res.status(502).json({
          error: 'ভয়েস অডিও তৈরি করা সম্ভব হয়নি। অনুগ্রহ করে আবার চেষ্টা করুন।',
        });
        return;
      }

      cachedVoiceBase64 = base64Audio;
      res.json({
        audioBase64: base64Audio,
        mimeType: 'audio/wav',
        cached: false,
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'ভয়েস জেনারেশনে অপ্রত্যাশিত ত্রুটি হয়েছে।';
      res.status(500).json({ error: message });
    }
  });

  if (!IS_PRODUCTION) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
