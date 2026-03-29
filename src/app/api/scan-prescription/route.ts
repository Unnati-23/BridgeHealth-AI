import { NextRequest, NextResponse } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai'

const GEMINI_KEY = process.env.GEMINI_API_KEY

const PRESCRIPTION_PROMPT = `You are a pharmaceutical expert assistant. A patient has uploaded a photo of their prescription. Your job is to:
1. Read every medicine listed on the prescription
2. Identify the generic name for each brand-name medicine
3. Suggest cheaper generic or biosimilar alternatives that contain the same active ingredient

## RULES
- Only list medicines clearly visible on the prescription
- For each medicine, find the generic/unbranded version which is always cheaper
- Give realistic price savings estimates (generics are typically 40-90% cheaper than brand names)
- Always include the safety note that the doctor must be consulted before switching
- If a medicine is already generic, say so and mark savings as minimal
- Include dosage and frequency as written on the prescription
- Be specific — "Metformin 500mg" is better than "diabetes medicine"

Return ONLY a valid JSON object — no markdown fences, no text outside JSON:
{
  "doctor_name": "Doctor's name if visible, or null",
  "patient_name": "Patient's name if visible, or null",
  "date": "Prescription date if visible, or null",
  "clinic": "Clinic or hospital name if visible, or null",
  "medicines": [
    {
      "brand_name": "Exact name written on prescription",
      "generic_name": "Generic/INN name of the active ingredient",
      "dosage": "e.g. 500mg",
      "frequency": "e.g. Twice daily after meals",
      "duration": "e.g. 7 days, or null if not specified",
      "is_already_generic": true or false,
      "alternatives": [
        {
          "name": "Generic alternative name",
          "manufacturer": "Example manufacturer if known, or 'Various manufacturers'",
          "estimated_savings_percent": 60,
          "note": "Short note e.g. Same active ingredient, same strength"
        }
      ]
    }
  ],
  "total_medicines": 3,
  "safety_note": "Always consult your prescribing doctor or pharmacist before switching to a generic or alternative medicine. Generics contain the same active ingredient but may differ in inactive ingredients."
}`

export async function POST(req: NextRequest) {
  const formData = await req.formData()
  const imageFile = formData.get('image') as File | null

  if (!imageFile) {
    return NextResponse.json({ error: 'No image provided' }, { status: 400 })
  }

  if (!GEMINI_KEY || GEMINI_KEY === 'your_gemini_key_here') {
    return NextResponse.json({ error: 'Gemini API key not configured' }, { status: 500 })
  }

  const bytes = await imageFile.arrayBuffer()
  const base64 = Buffer.from(bytes).toString('base64')
  const mimeType = imageFile.type || 'image/jpeg'

  try {
    const genAI = new GoogleGenerativeAI(GEMINI_KEY)
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' })

    const result = await model.generateContent([
      { inlineData: { mimeType, data: base64 } },
      { text: `${PRESCRIPTION_PROMPT}\n\nAnalyze this prescription image and return JSON only:` },
    ])

    const text = result.response.text()
    const jsonMatch = text.match(/\{[\s\S]*\}/)
    if (!jsonMatch) throw new Error('No JSON in response')

    const data = JSON.parse(jsonMatch[0])
    console.log('Prescription scan:', data.total_medicines, 'medicines found')
    return NextResponse.json(data)
  } catch (err) {
    console.error('Prescription scan error:', err)
    return NextResponse.json({ error: 'Could not read prescription. Please try with a clearer image.' }, { status: 500 })
  }
}
