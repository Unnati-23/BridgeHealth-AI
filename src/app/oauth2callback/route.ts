import { NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get('code')
  const error = req.nextUrl.searchParams.get('error')

  if (error) {
    return new NextResponse(`<html><body style="font-family:sans-serif;padding:40px"><h2>Error: ${error}</h2></body></html>`, {
      headers: { 'Content-Type': 'text/html' },
    })
  }

  if (!code) {
    return new NextResponse(`<html><body style="font-family:sans-serif;padding:40px"><h2>No code received</h2></body></html>`, {
      headers: { 'Content-Type': 'text/html' },
    })
  }

  const params = new URLSearchParams({
    code,
    client_id: process.env.GOOGLE_CLIENT_ID!,
    client_secret: process.env.GOOGLE_CLIENT_SECRET!,
    redirect_uri: 'http://localhost:4000/oauth2callback',
    grant_type: 'authorization_code',
  })

  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params.toString(),
  })

  const tokens = await res.json()

  return new NextResponse(`
    <html>
    <body style="font-family:sans-serif;padding:40px;max-width:700px">
      <h2 style="color:green">OAuth Success!</h2>
      <p><strong>Refresh Token:</strong></p>
      <textarea style="width:100%;height:100px;font-family:monospace;font-size:13px;padding:12px;border:2px solid #1a73e8;border-radius:8px">${tokens.refresh_token || 'NOT RETURNED — see full response below'}</textarea>
      <p><strong>Full Response:</strong></p>
      <pre style="background:#f5f5f5;padding:16px;border-radius:8px;overflow:auto">${JSON.stringify(tokens, null, 2)}</pre>
    </body>
    </html>
  `, {
    headers: { 'Content-Type': 'text/html' },
  })
}
