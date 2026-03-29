import { NextRequest, NextResponse } from 'next/server'

const FONADA_KEY = process.env.FONDALABS_API_KEY

export async function POST(req: NextRequest) {
  if (!FONADA_KEY) {
    return NextResponse.json({ error: 'FonadaLabs API key not configured' }, { status: 500 })
  }

  try {
    const formData = await req.formData()
    const audio = formData.get('audio') as Blob | null
    const language = (formData.get('language') as string) || 'hi'

    if (!audio) {
      return NextResponse.json({ error: 'No audio provided' }, { status: 400 })
    }

    // Forward to FonadaLabs ASR API
    const fonadaForm = new FormData()
    fonadaForm.append('audio', audio, 'audio.wav')
    fonadaForm.append('language', language)
    fonadaForm.append('format', 'json')

    const response = await fetch('https://api.fonada.ai/v1/asr/transcribe', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${FONADA_KEY}`,
      },
      body: fonadaForm,
    })

    if (!response.ok) {
      const err = await response.text()
      console.error('FonadaLabs error:', err)
      return NextResponse.json({ error: 'FonadaLabs transcription failed' }, { status: 502 })
    }

    const result = await response.json()
    // FonadaLabs returns: { engine, language, text, timings_ms }
    return NextResponse.json({ transcript: result.text || '' })
  } catch (err) {
    console.error('FonadaLabs route error:', err)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}
