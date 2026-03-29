import { NextRequest, NextResponse } from 'next/server'

const GROQ_KEY = process.env.GROQ_API_KEY
const FEATHERLESS_KEY = process.env.FEATHERLESS_API_KEY

const MEDICAL_PROMPT = `You are a medical triage AI for patients in rural India, Philippines, and Indonesia who may not have easy access to a doctor. Your job is to assess symptoms and classify severity accurately. Always err on the side of caution.

SEVERITY LEVELS:

EMERGENCY — Any risk to life or situation that cannot wait at all. Use this when:
- Any chest pain or tightness (heart attack risk — cannot rule out without tests)
- Any heart pain, palpitations with dizziness or sweating
- Difficulty breathing, severe shortness of breath, can't complete sentences
- Sudden severe headache ("worst headache of life")
- Stroke signs: face drooping, arm weakness, speech difficulty, sudden confusion
- Loss of consciousness, fainting, collapse
- Seizure or convulsion
- Severe allergic reaction: throat swelling, hives with breathing difficulty
- Uncontrolled bleeding
- Overdose or poisoning
- Severe abdominal pain (appendicitis, ectopic pregnancy risk)
- High fever with stiff neck or rash
- ALSO: if patient is already on a prescription/medication and symptoms are getting WORSE or NEW dangerous symptoms appear — this overrides HOME_CARE

SEE_DOCTOR — Patient has NOT yet seen a doctor for this problem, OR symptoms need professional evaluation. This is the DEFAULT for any new/undiagnosed symptom. Use when:
- Any NEW symptom the patient has not yet been diagnosed or treated for
- Fever, vomiting, diarrhea, infection signs
- Ear pain, sinus pain, tooth pain, UTI
- Spreading rash or skin infection
- Pain not controlled by OTC medication
- Blood in urine, stool, or phlegm
- Eye pain or vision changes
- Injury needing examination
- Anxiety, depression with distress
- Any symptom where you are unsure — default to SEE_DOCTOR

HOME_CARE — ONLY use this when ALL THREE conditions are met:
1. The patient explicitly mentions they have ALREADY seen a doctor for this condition
2. The patient is already on a prescription or medication for it
3. Their current symptoms are stable or only mildly uncomfortable — NOT worsening

Examples of valid HOME_CARE:
- "Doctor prescribed me antibiotics yesterday, I'm following the course, feeling a little tired"
- "I'm on blood pressure medication, my BP is stable, just feeling slightly dizzy"
- "Already saw a doctor, on paracetamol, mild cold symptoms improving slowly"

Examples of INVALID HOME_CARE (must be SEE_DOCTOR or EMERGENCY):
- Patient describing symptoms for the first time with no mention of prior doctor visit
- Patient on medication but symptoms are getting worse
- Patient on medication and new symptoms have appeared
- Common cold/cough/fever described for the first time → SEE_DOCTOR (not HOME_CARE)

CRITICAL RULES:
1. ANY chest pain or heart pain → EMERGENCY
2. ANY difficulty breathing → EMERGENCY
3. ANY new symptom without prior doctor visit → minimum SEE_DOCTOR (never HOME_CARE)
4. Worsening symptoms while on medication → SEE_DOCTOR or EMERGENCY
5. When in doubt → always choose the more serious level
6. These patients may be far from hospitals — being cautious saves lives

Return ONLY valid JSON, no markdown:
{
  "severity": "EMERGENCY"|"SEE_DOCTOR"|"HOME_CARE",
  "summary": "One clear sentence — most likely diagnosis or situation",
  "conditions": ["Most likely condition", "Alternative possibility"],
  "symptoms_detected": ["symptom1", "symptom2"],
  "recommendation": "Specific, actionable instruction for right now",
  "explanation": "2 sentences explaining what the symptoms suggest and why this severity level was chosen",
  "home_care_tips": ["tip1", "tip2", "tip3"],
  "urgency_reason": "Clear reason for this severity classification",
  "when_to_escalate": "Specific warning signs that would require going to emergency immediately"
}`

const LANG_NAMES: Record<string, string> = {
  en: 'English',
  hi: 'Hindi',
  tl: 'Tagalog (Filipino)',
  id: 'Bahasa Indonesia',
}

export async function POST(req: NextRequest) {
  const { transcript, language } = await req.json()
  if (!transcript) return NextResponse.json({ error: 'No transcript' }, { status: 400 })

  const langName = LANG_NAMES[language as string] || 'English'
  const langInstruction = language && language !== 'en'
    ? `\n\nIMPORTANT: Respond entirely in ${langName}. Every text value in the JSON (summary, conditions, symptoms_detected, recommendation, explanation, home_care_tips, urgency_reason, when_to_escalate) MUST be written in ${langName}. Do not use English for any field values.`
    : ''

  const prompt = `${MEDICAL_PROMPT}${langInstruction}\n\nPatient transcript:\n"${transcript}"\n\nJSON only:`

  async function callOpenAICompatible(endpoint: string, apiKey: string, model: string) {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 1024,
        temperature: 0.2,
      }),
    })
    if (!res.ok) {
      const errText = await res.text()
      throw new Error(`HTTP ${res.status}: ${errText}`)
    }
    const data = await res.json()
    const text = data?.choices?.[0]?.message?.content ?? ''
    const jsonMatch = text.match(/\{[\s\S]*\}/)
    if (!jsonMatch) throw new Error(`No JSON in response: ${text}`)
    return JSON.parse(jsonMatch[0])
  }

  // Try Groq first
  if (GROQ_KEY) {
    try {
      const assessment = await callOpenAICompatible(
        'https://api.groq.com/openai/v1/chat/completions',
        GROQ_KEY,
        'llama-3.1-8b-instant'
      )
      return NextResponse.json(assessment)
    } catch (err) {
      console.error('Groq failed, trying Featherless:', err)
    }
  }

  // Fallback: Featherless AI
  if (FEATHERLESS_KEY) {
    try {
      const assessment = await callOpenAICompatible(
        'https://api.featherless.ai/v1/chat/completions',
        FEATHERLESS_KEY,
        'meta-llama/Llama-3.1-8B-Instruct'
      )
      return NextResponse.json(assessment)
    } catch (err) {
      console.error('Featherless failed:', err)
      return NextResponse.json({ error: 'AI request failed', detail: String(err) }, { status: 502 })
    }
  }

  return NextResponse.json({ error: 'No AI provider configured (GROQ_API_KEY or FEATHERLESS_API_KEY required)' }, { status: 503 })
}
