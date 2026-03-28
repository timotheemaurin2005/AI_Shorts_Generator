#!/usr/bin/env node
/**
 * ElevenLabs Voiceover Generator for Short1
 * Usage: ELEVENLABS_API_KEY=your_key node scripts/generate-voiceover.mjs
 *
 * Voice: Adam (premade, deep authoritative narrator)
 * Model: eleven_turbo_v2_5
 * Output: public/audio/voiceover.mp3
 */

import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// ── 42-second consensus script (Pattern Interrupt + Analogy + Trend) ────────
const SCRIPT = `Your mouse is now obsolete.
As of March 2026, GPT-5.4 can see your screen, control your apps, and get your work done — without you touching a single button.
Think of it like hiring the world's smartest intern: you give it a goal, it opens Chrome, finds the data, writes the email, and hits send.
This isn't future tech. It's live right now.
Forty percent of companies will deploy AI agents this year alone.
The question is simple: will you be giving the orders — or being replaced by someone who already is?
Follow for AI explained simply. No jargon. Just vibes.`;

// ── Auto-discover Sarah voice; fall back to Adam ─────────────────────────────
async function resolveVoiceId(apiKey) {
  try {
    const res = await fetch('https://api.elevenlabs.io/v1/voices', {
      headers: {'xi-api-key': apiKey},
    });
    const {voices} = await res.json();
    const sarah = voices.find((v) => v.name.toLowerCase() === 'sarah');
    if (sarah) {
      console.log(`🎤  Found Sarah voice: ${sarah.voice_id}`);
      return sarah.voice_id;
    }
  } catch {}
  console.log('⚠️  Sarah not found — falling back to Adam');
  return 'pNInz6obpgDQGcFmaJgB'; // Adam fallback
}

const MODEL_ID = 'eleven_turbo_v2_5';


async function generateVoiceover() {
  const apiKey = process.env.ELEVENLABS_API_KEY;

  if (!apiKey) {
    console.error('❌ ELEVENLABS_API_KEY not set.');
    process.exit(1);
  }

  const voiceId = await resolveVoiceId(apiKey);
  console.log('🎙  Generating voiceover...');

  const response = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`,

    {
      method: 'POST',
      headers: {
        'xi-api-key': apiKey,
        'Content-Type': 'application/json',
        Accept: 'audio/mpeg',
      },
      body: JSON.stringify({
        text: SCRIPT,
        model_id: MODEL_ID,
        voice_settings: {
          stability: 0.45,
          similarity_boost: 0.85,
          style: 0.3,
          use_speaker_boost: true,
        },
      }),
    },
  );

  if (!response.ok) {
    const err = await response.text();
    console.error('❌ ElevenLabs API error:', response.status, err);
    process.exit(1);
  }

  const arrayBuffer = await response.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  const outPath = path.join(__dirname, '..', 'public', 'audio', 'voiceover.mp3');
  fs.mkdirSync(path.dirname(outPath), {recursive: true});
  fs.writeFileSync(outPath, buffer);

  console.log(`✅ Voiceover saved to: ${outPath}`);
  console.log(`   File size: ${(buffer.length / 1024).toFixed(1)} KB`);
}

generateVoiceover().catch(console.error);
