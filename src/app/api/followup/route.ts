import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export async function POST(req: NextRequest) {
  try {
    const { transcript, language = 'en' } = await req.json()

    const prompt = `A patient described their symptoms: "${transcript}"

Your job: identify which critical clinical details are STILL MISSING for a diagnosis.

Rules:
- If they already mentioned how long (e.g. "for 2 days", "since yesterday", "past week") — do NOT ask about duration
- If they mentioned severity or pain level (e.g. "really bad", "mild", "9 out of 10") — do NOT ask about severity
- If they mentioned location (e.g. "left side", "behind my sternum", "lower abdomen") — do NOT ask about location
- If they mentioned whether it spreads/radiates — do NOT ask about it
- If they already gave very comprehensive information, return []
- Language of response should match: ${language}
- Keep questions natural and conversational, like a real doctor

Return ONLY a valid JSON array of question strings. No explanation, no markdown. Max 2 questions.

Examples:
["How long have you had this chest pain?"]
["On a scale of 1 to 10, how severe is the pain?", "Does it spread to your arm or jaw?"]
[]`

    const response = await client.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 200,
      messages: [{ role: 'user', content: prompt }],
    })

    const text = response.content[0].type === 'text' ? response.content[0].text.trim() : '[]'

    let questions: string[] = []
    try {
      const parsed = JSON.parse(text)
      if (Array.isArray(parsed)) questions = parsed.slice(0, 2)
    } catch {
      questions = []
    }

    return NextResponse.json({ questions })
  } catch {
    return NextResponse.json({ questions: [] })
  }
}
