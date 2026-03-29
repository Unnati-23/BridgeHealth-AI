import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET /api/profile — fetch saved profile
export async function GET() {
  try {
    const profile = await prisma.userProfile.findUnique({ where: { id: 'default' } })
    return NextResponse.json(profile ?? {})
  } catch (err) {
    console.error('Profile fetch error:', err)
    return NextResponse.json({}, { status: 500 })
  }
}

// POST /api/profile — save/update profile fields
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { userEmail, caregiverEmail, caregiverPhone, zipCode, name } = body

    const profile = await prisma.userProfile.upsert({
      where: { id: 'default' },
      update: {
        ...(userEmail !== undefined && { userEmail }),
        ...(caregiverEmail !== undefined && { caregiverEmail }),
        ...(caregiverPhone !== undefined && { caregiverPhone }),
        ...(zipCode !== undefined && { zipCode }),
        ...(name !== undefined && { name }),
      },
      create: {
        id: 'default',
        userEmail: userEmail ?? null,
        caregiverEmail: caregiverEmail ?? null,
        caregiverPhone: caregiverPhone ?? null,
        zipCode: zipCode ?? null,
        name: name ?? null,
      },
    })

    return NextResponse.json(profile)
  } catch (err) {
    console.error('Profile save error:', err)
    return NextResponse.json({ error: 'Failed to save profile' }, { status: 500 })
  }
}
