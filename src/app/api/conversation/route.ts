import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export async function POST(req: NextRequest) {
  try {
    const { messages, language = 'en' } = await req.json()

    const langNote = language !== 'en'
      ? `Respond in the patient's language (language code: ${language}).`
      : ''

    const system = `You are a sharp medical AI doing a voice symptom assessment using the SAMPLE framework. ${langNote}

SAMPLE stands for the 6 things you must collect (ask each one that hasn't been answered yet):
S — Signs & Symptoms: what exactly they feel, where, severity 1-10, sharp/dull/burning
A — Allergies: any known drug, food, or environmental allergies
M — Medications: any medications currently being taken (prescription or OTC)
P — Pertinent medical history: previous conditions, surgeries, hospitalisations relevant to current symptoms
L — Last oral intake: last meal or drink consumed, and when
E — Events: what was the patient doing when symptoms started, any recent travel, stress, or injury

Symptom-specific depth questions (ask the most relevant one first before moving to SAMPLE):
- Chest pain → does it radiate to arm/jaw? constant or comes and goes?
- Headache → one side or both? sudden or gradual? any vision changes?
- Stomach pain → exact location? sharp or cramping? worse after eating?
- Fever → temperature reading? chills or body aches?
- Cough → dry or mucus? blood in mucus? chest tightness?
- Dizziness → room spinning or feeling faint? any falls?
- Breathing → constant or episodes? worse lying down?
- Back pain → radiates to leg? any numbness or weakness?

QUESTION ORDER: first ask the most important symptom-specific question, then go through A → M → P → L → E for any not yet answered.

STRICT OUTPUT RULES:
- Output ONLY the question — no acknowledgement, no preamble, no "Great!" or "I see"
- ≤15 words, natural spoken language
- Never ask about something already mentioned in the conversation`

    const response = await client.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 100,
      system,
      messages,
    })

    const raw = response.content[0].type === 'text' ? response.content[0].text.trim() : ''
    return NextResponse.json({ message: raw || "Can you describe the severity of your symptoms?", done: false })
  } catch {
    return NextResponse.json({ message: "Could you tell me more about your symptoms?", done: false })
  }
}
