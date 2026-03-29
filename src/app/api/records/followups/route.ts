import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const followups = await prisma.followUp.findMany({
      orderBy: { createdAt: 'desc' },
      take: 20,
    })
    const records = await prisma.healthRecord.findMany({
      where: { id: { in: followups.map(f => f.recordId) } },
      select: { id: true, severity: true, summary: true, createdAt: true },
    })
    const recordMap = Object.fromEntries(records.map(r => [r.id, r]))
    const result = followups.map(f => ({ ...f, record: recordMap[f.recordId] ?? null }))
    return NextResponse.json(result)
  } catch {
    return NextResponse.json([], { status: 500 })
  }
}
