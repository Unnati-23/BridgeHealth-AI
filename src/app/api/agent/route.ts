import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { Resend } from 'resend'
import { prisma } from '@/lib/prisma'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
const resend = new Resend(process.env.RESEND_API_KEY)

type Analysis = {
  severity: 'EMERGENCY' | 'SEE_DOCTOR' | 'HOME_CARE'
  summary: string
  conditions: string[]
  symptoms_detected: string[]
  recommendation: string
  home_care_tips: string[]
  when_to_escalate: string
}

/* ── Tool definitions ─────────────────────────────────────────── */
const tools: Anthropic.Tool[] = [
  // ── Agent 1: Health Record ────────────────────────────────────
  {
    name: 'save_health_record',
    description: 'Save this health assessment to the patient database.',
    input_schema: {
      type: 'object' as const,
      properties: {
        severity: { type: 'string', enum: ['EMERGENCY', 'SEE_DOCTOR', 'HOME_CARE'] },
        summary: { type: 'string' },
        symptoms: { type: 'array', items: { type: 'string' } },
      },
      required: ['severity', 'summary', 'symptoms'],
    },
  },
  {
    name: 'get_patient_history',
    description: 'Get the last 5 health records to detect recurring symptom patterns.',
    input_schema: { type: 'object' as const, properties: {}, required: [] },
  },
  {
    name: 'send_health_report_email',
    description: 'Send the full health report to the patient email.',
    input_schema: {
      type: 'object' as const,
      properties: { to: { type: 'string' } },
      required: ['to'],
    },
  },
  {
    name: 'send_emergency_alert_email',
    description: 'Send an emergency alert email to the caregiver.',
    input_schema: {
      type: 'object' as const,
      properties: { to: { type: 'string' } },
      required: ['to'],
    },
  },
  {
    name: 'generate_care_plan',
    description: 'Generate a personalized 7-day care plan based on symptoms and severity.',
    input_schema: {
      type: 'object' as const,
      properties: {
        symptoms: { type: 'array', items: { type: 'string' } },
        severity: { type: 'string' },
        conditions: { type: 'array', items: { type: 'string' } },
      },
      required: ['symptoms', 'severity'],
    },
  },
  // ── Agent 2: Medication Reminder ─────────────────────────────
  {
    name: 'check_medications',
    description: 'Extract medications from the transcript, check for interactions, and send a daily medication schedule email to the patient.',
    input_schema: {
      type: 'object' as const,
      properties: {
        medications: { type: 'array', items: { type: 'string' }, description: 'List of medications mentioned by the patient' },
        symptoms: { type: 'array', items: { type: 'string' } },
        to: { type: 'string', description: 'Patient email' },
      },
      required: ['medications'],
    },
  },
  // ── Agent 3: Follow-up Scheduler ─────────────────────────────
  {
    name: 'schedule_followup',
    description: 'Schedule a 24-hour follow-up check for SEE_DOCTOR or EMERGENCY cases. Creates a follow-up record that will trigger a reminder.',
    input_schema: {
      type: 'object' as const,
      properties: {
        severity: { type: 'string' },
        to: { type: 'string', description: 'Patient email for follow-up' },
      },
      required: ['severity'],
    },
  },
  // ── Agent 4: Symptom Trend Analyzer ──────────────────────────
  {
    name: 'analyze_symptom_trends',
    description: 'Analyze all historical health records to detect recurring patterns and generate a trend report.',
    input_schema: { type: 'object' as const, properties: {}, required: [] },
  },
  // ── Agent 5: Nearby Care Finder ───────────────────────────────
  {
    name: 'find_nearby_clinics',
    description: 'Find nearby clinics or urgent care centers based on the patient ZIP code and severity. Use for SEE_DOCTOR or EMERGENCY cases.',
    input_schema: {
      type: 'object' as const,
      properties: {
        zipCode: { type: 'string' },
        severity: { type: 'string' },
        symptoms: { type: 'array', items: { type: 'string' } },
      },
      required: ['severity'],
    },
  },
  // ── Agent 6: Pre-Appointment Prep ────────────────────────────
  {
    name: 'generate_appointment_prep',
    description: 'Generate a pre-appointment summary document the patient can bring to their doctor visit.',
    input_schema: {
      type: 'object' as const,
      properties: {
        symptoms: { type: 'array', items: { type: 'string' } },
        conditions: { type: 'array', items: { type: 'string' } },
        medications: { type: 'array', items: { type: 'string' } },
        severity: { type: 'string' },
        to: { type: 'string', description: 'Patient email' },
      },
      required: ['symptoms', 'severity'],
    },
  },
]

/* ── Tool executor ────────────────────────────────────────────── */
const LANG_NAMES: Record<string, string> = { en: 'English', hi: 'Hindi', tl: 'Tagalog (Filipino)', id: 'Bahasa Indonesia' }

const AGENT_LOG: Record<string, {
  recordSaved: string
  reportEmailed: (to: string) => string
  emergencyEmailed: (to: string) => string
  carePlanGenerated: string
  medCheck: (meds: string) => string
  medEmailed: (to: string) => string
  followupScheduled: string
  trendAnalyzed: string
  clinicsFound: (count: number, type: string) => string
  appointmentPrepGenerated: string
  appointmentPrepEmailed: (to: string) => string
}> = {
  en: {
    recordSaved: 'Health record saved to database',
    reportEmailed: (to) => `Health report emailed to ${to}`,
    emergencyEmailed: (to) => `Emergency alert emailed to ${to}`,
    carePlanGenerated: '7-day personalized care plan generated',
    medCheck: (meds) => `Medication check done: ${meds}`,
    medEmailed: (to) => `Medication reminder emailed to ${to}`,
    followupScheduled: '24-hour follow-up check scheduled',
    trendAnalyzed: 'Symptom trend analysis completed',
    clinicsFound: (count, type) => `Found ${count} nearby ${type} options`,
    appointmentPrepGenerated: 'Pre-appointment doctor visit summary generated',
    appointmentPrepEmailed: (to) => `Appointment prep emailed to ${to}`,
  },
  hi: {
    recordSaved: 'स्वास्थ्य रिकॉर्ड डेटाबेस में सेव हुआ',
    reportEmailed: (to) => `${to} को स्वास्थ्य रिपोर्ट ईमेल की गई`,
    emergencyEmailed: (to) => `${to} को आपातकालीन अलर्ट ईमेल किया गया`,
    carePlanGenerated: '7-दिवसीय व्यक्तिगत देखभाल योजना तैयार हुई',
    medCheck: (meds) => `दवा जांच पूरी: ${meds}`,
    medEmailed: (to) => `${to} को दवा रिमाइंडर ईमेल किया गया`,
    followupScheduled: '24-घंटे का फॉलो-अप शेड्यूल किया गया',
    trendAnalyzed: 'लक्षण प्रवृत्ति विश्लेषण पूर्ण',
    clinicsFound: (count, type) => `${count} नजदीकी ${type} विकल्प मिले`,
    appointmentPrepGenerated: 'डॉक्टर अपॉइंटमेंट सारांश तैयार हुआ',
    appointmentPrepEmailed: (to) => `${to} को अपॉइंटमेंट तैयारी ईमेल की गई`,
  },
  tl: {
    recordSaved: 'Na-save ang health record sa database',
    reportEmailed: (to) => `Na-email ang health report sa ${to}`,
    emergencyEmailed: (to) => `Na-email ang emergency alert sa ${to}`,
    carePlanGenerated: 'Nabuo ang 7-araw na personalized care plan',
    medCheck: (meds) => `Natapos ang pagsuri ng gamot: ${meds}`,
    medEmailed: (to) => `Na-email ang paalala sa gamot sa ${to}`,
    followupScheduled: 'Naka-iskedyul ang 24-oras na follow-up',
    trendAnalyzed: 'Natapos ang pagsusuri ng trend ng sintomas',
    clinicsFound: (count, type) => `Nahanap ang ${count} malapit na ${type}`,
    appointmentPrepGenerated: 'Nabuo ang buod ng pagbisita sa doktor',
    appointmentPrepEmailed: (to) => `Na-email ang appointment prep sa ${to}`,
  },
  id: {
    recordSaved: 'Catatan kesehatan tersimpan ke database',
    reportEmailed: (to) => `Laporan kesehatan dikirim ke ${to}`,
    emergencyEmailed: (to) => `Peringatan darurat dikirim ke ${to}`,
    carePlanGenerated: 'Rencana perawatan 7 hari telah dibuat',
    medCheck: (meds) => `Pemeriksaan obat selesai: ${meds}`,
    medEmailed: (to) => `Pengingat obat dikirim ke ${to}`,
    followupScheduled: 'Tindak lanjut 24 jam telah dijadwalkan',
    trendAnalyzed: 'Analisis tren gejala selesai',
    clinicsFound: (count, type) => `Ditemukan ${count} pilihan ${type} terdekat`,
    appointmentPrepGenerated: 'Ringkasan kunjungan dokter telah dibuat',
    appointmentPrepEmailed: (to) => `Persiapan janji dikirim ke ${to}`,
  },
}

async function executeTool(
  name: string,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  input: Record<string, any>,
  analysis: Analysis,
  recordId: string,
  agentLog: string[],
  language: string = 'en'
): Promise<string> {
  const AL = AGENT_LOG[language] || AGENT_LOG.en
  switch (name) {

    /* ── Agent 1: Health Record ─────────────────────────────── */
    case 'save_health_record': {
      await prisma.healthRecord.update({
        where: { id: recordId },
        data: {
          severity: input.severity,
          summary: input.summary,
          symptoms: JSON.stringify(input.symptoms),
        },
      })
      agentLog.push(AL.recordSaved)
      return 'Health record saved successfully.'
    }

    case 'get_patient_history': {
      const records = await prisma.healthRecord.findMany({
        orderBy: { createdAt: 'desc' },
        take: 6,
        where: { NOT: { id: recordId } },
        select: { severity: true, symptoms: true, createdAt: true },
      })
      if (records.length === 0) return 'No previous records. This is the first check-in.'
      const history = records.map((r) => ({
        severity: r.severity,
        symptoms: JSON.parse(r.symptoms),
        date: r.createdAt.toISOString().split('T')[0],
      }))
      return JSON.stringify(history)
    }

    case 'send_health_report_email': {
      const severityLabel: Record<string, string> = {
        EMERGENCY: '🚨 EMERGENCY', SEE_DOCTOR: '⚠️ See a Doctor', HOME_CARE: '✅ Home Care',
      }
      const severity = severityLabel[analysis.severity] ?? '📋 Assessment'
      const symptoms = analysis.symptoms_detected?.join(', ') || 'N/A'
      const conditions = analysis.conditions?.join(', ') || 'N/A'
      const tips = analysis.home_care_tips?.map((t: string) => `<li>${t}</li>`).join('') || ''
      await resend.emails.send({
        from: 'BridgeHealth AI <onboarding@resend.dev>',
        to: input.to,
        subject: `Your BridgeHealth AI Health Report — ${severity}`,
        html: `<div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:24px;background:#f9fafb;border-radius:12px">
          <h1 style="color:#1a73e8">BridgeHealth AI</h1>
          <div style="background:white;border-radius:8px;padding:20px;margin-bottom:16px;border-left:4px solid #1a73e8">
            <h2>${severity}</h2><p>${analysis.summary}</p>
          </div>
          <div style="background:white;border-radius:8px;padding:20px;margin-bottom:16px">
            <h3 style="font-size:13px;color:#666;text-transform:uppercase">Symptoms</h3><p>${symptoms}</p>
          </div>
          <div style="background:white;border-radius:8px;padding:20px;margin-bottom:16px">
            <h3 style="font-size:13px;color:#666;text-transform:uppercase">Possible Conditions</h3><p>${conditions}</p>
          </div>
          <div style="background:white;border-radius:8px;padding:20px;margin-bottom:16px">
            <h3 style="font-size:13px;color:#666;text-transform:uppercase">Recommendation</h3><p>${analysis.recommendation}</p>
          </div>
          ${tips ? `<div style="background:white;border-radius:8px;padding:20px"><h3 style="font-size:13px;color:#666;text-transform:uppercase">Home Care Tips</h3><ul>${tips}</ul></div>` : ''}
          <p style="text-align:center;color:#999;font-size:12px;margin-top:24px">Sent by BridgeHealth AI Agent · For informational purposes only</p>
        </div>`,
      })
      agentLog.push(AL.reportEmailed(input.to))
      return `Health report sent to ${input.to}`
    }

    case 'send_emergency_alert_email': {
      const symptoms = analysis.symptoms_detected?.join(', ') || 'critical symptoms'
      await resend.emails.send({
        from: 'BridgeHealth AI <onboarding@resend.dev>',
        to: input.to,
        subject: '🚨 EMERGENCY ALERT — Immediate Action Required',
        html: `<div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:24px;background:#fff1f2;border-radius:12px">
          <div style="text-align:center;background:#e11d48;border-radius:8px;padding:20px;margin-bottom:24px">
            <h1 style="color:white;margin:0">🚨 EMERGENCY</h1>
            <p style="color:rgba(255,255,255,0.9);margin:4px 0">Your patient needs immediate medical attention</p>
          </div>
          <div style="background:white;border-radius:8px;padding:20px;margin-bottom:16px;border-left:4px solid #e11d48">
            <h2 style="color:#e11d48">Critical Condition Detected</h2><p>${analysis.summary}</p>
          </div>
          <div style="background:white;border-radius:8px;padding:20px;margin-bottom:16px">
            <h3 style="font-size:13px;color:#666;text-transform:uppercase">Symptoms</h3><p>${symptoms}</p>
          </div>
          <div style="background:#e11d48;border-radius:8px;padding:20px;text-align:center">
            <p style="color:white;font-size:20px;font-weight:bold;margin:0">Call 911 Immediately</p>
          </div>
          <p style="text-align:center;color:#999;font-size:12px;margin-top:24px">Sent by BridgeHealth AI Emergency Agent</p>
        </div>`,
      })
      agentLog.push(AL.emergencyEmailed(input.to))
      return `Emergency alert sent to ${input.to}`
    }

    case 'generate_care_plan': {
      const langName = LANG_NAMES[language] || 'English'
      const langInstruction = language !== 'en' ? ` Respond entirely in ${langName}.` : ''
      const planRes = await client.messages.create({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 600,
        messages: [{
          role: 'user',
          content: `Generate a concise 7-day care plan for a patient with severity: ${input.severity}, symptoms: ${(input.symptoms || []).join(', ')}, possible conditions: ${(input.conditions || []).join(', ')}.${langInstruction}
Format as day ranges with bullet actions. Keep it practical and under 400 words.`
        }]
      })
      const plan = planRes.content[0].type === 'text' ? planRes.content[0].text : buildCarePlan(input.symptoms, input.severity, input.conditions || [], language)
      await prisma.healthRecord.update({ where: { id: recordId }, data: { carePlan: plan } })
      agentLog.push(AL.carePlanGenerated)
      return plan
    }

    /* ── Agent 2: Medication Reminder ───────────────────────── */
    case 'check_medications': {
      const meds: string[] = input.medications || []
      if (meds.length === 0) return 'No medications mentioned by the patient.'

      // Save medications to record
      await prisma.healthRecord.update({
        where: { id: recordId },
        data: { medications: JSON.stringify(meds) },
      })

      // Build interaction warnings using Claude
      const interactionCheck = await client.messages.create({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 400,
        messages: [{
          role: 'user',
          content: `Patient is taking: ${meds.join(', ')}. List any important drug interactions or warnings in 2-3 bullet points. Keep it brief and practical. If no significant interactions, say "No major interactions found."${language !== 'en' ? ` Respond in ${LANG_NAMES[language] || 'English'}.` : ''}`
        }]
      })
      const interactions = interactionCheck.content[0].type === 'text' ? interactionCheck.content[0].text : 'No interaction data available.'

      agentLog.push(AL.medCheck(meds.join(', ')))

      // Send email if address provided
      if (input.to) {
        const medList = meds.map((m) => `<li style="padding:4px 0">${m}</li>`).join('')
        await resend.emails.send({
          from: 'BridgeHealth AI <onboarding@resend.dev>',
          to: input.to,
          subject: '💊 Your Medication Reminder — BridgeHealth AI',
          html: `<div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:24px;background:#f0fdf4;border-radius:12px">
            <h1 style="color:#16a34a">💊 Medication Reminder</h1>
            <p style="color:#666">Your BridgeHealth AI agent has reviewed your current medications.</p>
            <div style="background:white;border-radius:8px;padding:20px;margin-bottom:16px">
              <h3 style="margin:0 0 12px;font-size:14px;color:#333">Current Medications</h3>
              <ul style="margin:0;padding-left:20px;color:#333">${medList}</ul>
            </div>
            <div style="background:white;border-radius:8px;padding:20px;margin-bottom:16px;border-left:4px solid #16a34a">
              <h3 style="margin:0 0 8px;font-size:14px;color:#333">Interaction Check</h3>
              <p style="margin:0;color:#555;white-space:pre-line">${interactions}</p>
            </div>
            <div style="background:white;border-radius:8px;padding:20px">
              <h3 style="margin:0 0 8px;font-size:14px;color:#333">General Reminders</h3>
              <ul style="margin:0;padding-left:20px;color:#555">
                <li>Take medications at the same time each day</li>
                <li>Do not skip doses without consulting your doctor</li>
                <li>Store medications as directed on the label</li>
                <li>Report any new side effects to your doctor immediately</li>
              </ul>
            </div>
            <p style="text-align:center;color:#999;font-size:12px;margin-top:24px">Sent by BridgeHealth Medication Agent · Always consult your doctor</p>
          </div>`,
        })
        agentLog.push(AL.medEmailed(input.to))
      }

      return `Medications saved. Interactions: ${interactions.substring(0, 200)}`
    }

    /* ── Agent 3: Follow-up Scheduler ──────────────────────── */
    case 'schedule_followup': {
      const needsFollowup = ['EMERGENCY', 'SEE_DOCTOR'].includes(input.severity)
      if (!needsFollowup) return 'No follow-up needed for HOME_CARE cases.'

      const dueAt = new Date(Date.now() + 24 * 60 * 60 * 1000) // 24h from now
      await prisma.followUp.create({ data: { recordId, dueAt } })
      await prisma.healthRecord.update({ where: { id: recordId }, data: { followupScheduled: true } })

      agentLog.push(AL.followupScheduled)
      return `Follow-up scheduled for ${dueAt.toISOString()}. Patient will be checked in 24 hours.`
    }

    /* ── Agent 4: Symptom Trend Analyzer ───────────────────── */
    case 'analyze_symptom_trends': {
      const allRecords = await prisma.healthRecord.findMany({
        orderBy: { createdAt: 'desc' },
        take: 20,
        select: { severity: true, symptoms: true, summary: true, createdAt: true },
      })

      if (allRecords.length < 2) {
        await prisma.healthRecord.update({ where: { id: recordId }, data: { trendAnalysis: 'Not enough history for trend analysis yet.' } })
        return 'Not enough history for trend analysis.'
      }

      // Count symptom frequency
      const symptomCount: Record<string, number> = {}
      const severityCount = { EMERGENCY: 0, SEE_DOCTOR: 0, HOME_CARE: 0 }
      for (const r of allRecords) {
        const syms: string[] = JSON.parse(r.symptoms)
        syms.forEach((s) => { symptomCount[s] = (symptomCount[s] || 0) + 1 })
        if (r.severity in severityCount) severityCount[r.severity as keyof typeof severityCount]++
      }

      const topSymptoms = Object.entries(symptomCount)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([s, n]) => `${s} (${n}x)`)

      const recurring = topSymptoms.filter((_, i) => {
        const count = Object.entries(symptomCount).sort((a, b) => b[1] - a[1])[i]?.[1] || 0
        return count > 1
      })

      const trendLabels: Record<string, Record<string, string>> = {
        en: { based: 'Based on', checkins: 'check-ins', recurring: '⚠️ Recurring symptoms', severity: '📊 Severity breakdown', emergency: 'emergency', doctor: 'doctor visits', home: 'home care', frequent: '🔁 Most frequent' },
        hi: { based: 'इन पर आधारित', checkins: 'चेक-इन', recurring: '⚠️ बार-बार लक्षण', severity: '📊 गंभीरता विवरण', emergency: 'आपातकाल', doctor: 'डॉक्टर विजिट', home: 'घरेलू देखभाल', frequent: '🔁 सबसे अधिक बार' },
        tl: { based: 'Batay sa', checkins: 'na check-in', recurring: '⚠️ Paulit-ulit na sintomas', severity: '📊 Breakdown ng kalubhaan', emergency: 'emergency', doctor: 'bisita sa doktor', home: 'home care', frequent: '🔁 Pinaka-madalas' },
        id: { based: 'Berdasarkan', checkins: 'check-in', recurring: '⚠️ Gejala berulang', severity: '📊 Rincian keparahan', emergency: 'darurat', doctor: 'kunjungan dokter', home: 'perawatan rumah', frequent: '🔁 Paling sering' },
      }
      const L = trendLabels[language] || trendLabels.en
      let trend = `${L.based} ${allRecords.length} ${L.checkins}:\n`
      if (recurring.length > 0) trend += `${L.recurring}: ${recurring.join(', ')}\n`
      trend += `${L.severity}: ${severityCount.EMERGENCY} ${L.emergency}, ${severityCount.SEE_DOCTOR} ${L.doctor}, ${severityCount.HOME_CARE} ${L.home}\n`
      trend += `${L.frequent}: ${topSymptoms.slice(0, 3).join(', ')}`

      await prisma.healthRecord.update({ where: { id: recordId }, data: { trendAnalysis: trend } })
      agentLog.push(AL.trendAnalyzed)
      return trend
    }

    /* ── Agent 5: Nearby Care Finder ───────────────────────── */
    case 'find_nearby_clinics': {
      const { zipCode, severity, symptoms } = input
      const needsCare = ['EMERGENCY', 'SEE_DOCTOR'].includes(severity)
      if (!needsCare) return 'No clinic finder needed for HOME_CARE.'

      const careType = severity === 'EMERGENCY' ? 'Emergency Room' : 'Urgent Care'
      const symptomText = (symptoms || []).join(', ')

      // Build clinic suggestions using Claude (no external API needed)
      const clinicRes = await client.messages.create({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 400,
        messages: [{
          role: 'user',
          content: `Patient needs ${careType} care${zipCode ? ` near ZIP ${zipCode}` : ''}. Symptoms: ${symptomText || 'general'}.
Return a JSON array of 3 clinic suggestions with this shape (no markdown):
[{"name":"...","type":"...","note":"...","action":"..."}]
- name: clinic type name (e.g. "St. Mary's Urgent Care")
- type: "Emergency Room" | "Urgent Care" | "Walk-in Clinic" | "Telehealth"
- note: one practical tip in ${LANG_NAMES[language] || 'English'} (e.g. "No appointment needed")
- action: Google Maps search URL using https://www.google.com/maps/search/${zipCode ? encodeURIComponent(careType + ' near ' + zipCode) : encodeURIComponent(careType)}
Make the first one match the severity level. Write the "note" field in ${LANG_NAMES[language] || 'English'}.`
        }]
      })

      let clinics = []
      try {
        const text = clinicRes.content[0].type === 'text' ? clinicRes.content[0].text : '[]'
        const match = text.match(/\[[\s\S]*\]/)
        if (match) clinics = JSON.parse(match[0])
      } catch { clinics = [] }

      // Always add a Google Maps fallback
      if (clinics.length === 0) {
        clinics = [
          { name: `Nearest ${careType}`, type: careType, note: 'Search on Google Maps', action: `https://www.google.com/maps/search/${encodeURIComponent(careType + (zipCode ? ' near ' + zipCode : ''))}` }
        ]
      }

      await prisma.healthRecord.update({ where: { id: recordId }, data: { nearbyClinics: JSON.stringify(clinics) } })
      agentLog.push(AL.clinicsFound(clinics.length, careType))
      return JSON.stringify(clinics)
    }

    /* ── Agent 6: Pre-Appointment Prep ─────────────────────── */
    case 'generate_appointment_prep': {
      const { symptoms, conditions, medications, severity } = input
      const needsPrep = ['EMERGENCY', 'SEE_DOCTOR'].includes(severity)
      if (!needsPrep) return 'Pre-appointment prep not needed for HOME_CARE.'

      const prepLang = LANG_NAMES[language] || 'English'
      const prepRes = await client.messages.create({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 700,
        messages: [{
          role: 'user',
          content: `Generate a doctor visit preparation document in ${prepLang} for a patient.
Severity: ${severity}
Symptoms: ${(symptoms || []).join(', ') || 'Not specified'}
Possible conditions: ${(conditions || []).join(', ') || 'Under evaluation'}
Medications: ${(medications || []).join(', ') || 'None reported'}
Recommendation: ${analysis.recommendation}
When to escalate: ${analysis.when_to_escalate || 'If symptoms worsen significantly'}

Include sections: current symptoms, possible conditions, current medications, severity level, recommendation, 5-6 questions to ask the doctor, when to escalate.
Keep it concise and practical. Write entirely in ${prepLang}.`
        }]
      })
      const prep = prepRes.content[0].type === 'text' ? prepRes.content[0].text : `Doctor Visit Preparation\n\nSymptoms: ${(symptoms || []).join(', ')}`

      await prisma.healthRecord.update({ where: { id: recordId }, data: { appointmentPrep: prep } })
      agentLog.push(AL.appointmentPrepGenerated)

      // Email if address provided
      if (input.to) {
        await resend.emails.send({
          from: 'BridgeHealth AI <onboarding@resend.dev>',
          to: input.to,
          subject: '📋 Your Doctor Visit Preparation — BridgeHealth AI',
          html: `<div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:24px;background:#fafaf9;border-radius:12px">
            <h1 style="color:#1a73e8">📋 Doctor Visit Prep</h1>
            <p style="color:#666">Print or show this to your doctor at your appointment.</p>
            <div style="background:white;border-radius:8px;padding:20px;border-left:4px solid #1a73e8">
              <pre style="font-family:sans-serif;white-space:pre-wrap;font-size:14px;color:#333;margin:0">${prep}</pre>
            </div>
            <p style="text-align:center;color:#999;font-size:12px;margin-top:24px">Sent by BridgeHealth AI · For informational purposes only</p>
          </div>`,
        })
        agentLog.push(AL.appointmentPrepEmailed(input.to))
      }

      return prep.substring(0, 300) + '...'
    }

    default:
      return 'Unknown tool'
  }
}

/* ── Care plan generator ──────────────────────────────────────── */
function buildCarePlan(symptoms: string[], severity: string, conditions: string[], language = 'en'): string {
  const isEmergency = severity === 'EMERGENCY'
  const isModerate = severity === 'SEE_DOCTOR'

  type PlanStrings = {
    emergencyTitle: string
    emergencyBody: string
    emergencyActions: string[]
    title: string
    focusedOn: string
    forConditions: string
    warning: string
    moderate: { day: string; focus: string; actions: string[] }[]
    home: { day: string; focus: string; actions: string[] }[]
  }

  const PLANS: Record<string, PlanStrings> = {
    en: {
      emergencyTitle: '**EMERGENCY CARE PLAN**',
      emergencyBody: 'Do not follow a home care plan. Seek immediate emergency care.',
      emergencyActions: ['Call 911 or go to the nearest ER immediately', 'Do not drive yourself', 'Stay calm and lie down if possible', 'Keep someone with you at all times'],
      title: '**7-Day Care Plan**',
      focusedOn: 'Focused on',
      forConditions: 'For',
      warning: '⚠️ If symptoms worsen at any point, seek medical attention immediately.',
      moderate: [
        { day: 'Day 1–2', focus: 'Rest & Monitor', actions: ['Rest completely, avoid physical exertion', 'Monitor symptoms every 4 hours', 'Stay hydrated — at least 8 glasses of water', 'Take prescribed medications if any'] },
        { day: 'Day 3–4', focus: 'Doctor Visit', actions: ['Book and attend doctor appointment', 'Bring the pre-appointment prep summary', 'Get prescribed medication if needed', 'Continue monitoring temperature and pain levels'] },
        { day: 'Day 5–7', focus: 'Recovery', actions: ['Follow the doctor treatment plan strictly', 'Gradual return to light activity only if feeling better', 'Continue medications as prescribed', 'Check in with caregiver daily'] },
      ],
      home: [
        { day: 'Day 1–2', focus: 'Rest & Hydrate', actions: ['Get plenty of rest — at least 8 hours of sleep', 'Drink warm fluids throughout the day', 'Avoid stress and heavy activities', 'Take OTC medication if needed (ibuprofen/paracetamol)'] },
        { day: 'Day 3–5', focus: 'Gentle Recovery', actions: ['Light activity only — short walks are fine', 'Eat light, nutritious meals', 'Continue hydration', 'Monitor if symptoms worsen'] },
        { day: 'Day 6–7', focus: 'Return to Normal', actions: ['Gradually resume normal activities', 'If symptoms persist, book a doctor visit', 'Maintain healthy diet and sleep schedule', 'Note any remaining symptoms for future reference'] },
      ],
    },
    hi: {
      emergencyTitle: '**आपातकालीन देखभाल योजना**',
      emergencyBody: 'घर पर देखभाल योजना न अपनाएं। तुरंत आपातकालीन चिकित्सा सहायता लें।',
      emergencyActions: ['तुरंत 112 पर कॉल करें या नजदीकी अस्पताल जाएं', 'खुद गाड़ी न चलाएं', 'शांत रहें और यदि संभव हो तो लेट जाएं', 'हर समय किसी को अपने साथ रखें'],
      title: '**7-दिवसीय देखभाल योजना**',
      focusedOn: 'इस पर ध्यान केंद्रित',
      forConditions: 'के लिए',
      warning: '⚠️ यदि लक्षण बिगड़ें तो तुरंत चिकित्सक से संपर्क करें।',
      moderate: [
        { day: 'दिन 1–2', focus: 'आराम और निगरानी', actions: ['पूरी तरह आराम करें, शारीरिक श्रम से बचें', 'हर 4 घंटे में लक्षणों की निगरानी करें', 'हाइड्रेटेड रहें — कम से कम 8 गिलास पानी', 'यदि कोई दवा निर्धारित हो तो लें'] },
        { day: 'दिन 3–4', focus: 'डॉक्टर विजिट', actions: ['डॉक्टर अपॉइंटमेंट बुक करें और जाएं', 'प्री-अपॉइंटमेंट सारांश साथ ले जाएं', 'यदि आवश्यक हो तो निर्धारित दवाएं लें', 'तापमान और दर्द के स्तर की निगरानी जारी रखें'] },
        { day: 'दिन 5–7', focus: 'रिकवरी', actions: ['डॉक्टर की उपचार योजना का सख्ती से पालन करें', 'बेहतर महसूस होने पर ही धीरे-धीरे हल्की गतिविधि करें', 'निर्धारित दवाएं जारी रखें', 'देखभालकर्ता से रोज चेक-इन करें'] },
      ],
      home: [
        { day: 'दिन 1–2', focus: 'आराम और हाइड्रेशन', actions: ['पर्याप्त आराम करें — कम से कम 8 घंटे की नींद', 'दिन भर गर्म तरल पदार्थ पिएं', 'तनाव और भारी गतिविधियों से बचें', 'यदि आवश्यक हो तो OTC दवा लें (ibuprofen/paracetamol)'] },
        { day: 'दिन 3–5', focus: 'हल्की रिकवरी', actions: ['केवल हल्की गतिविधि — छोटी सैर ठीक है', 'हल्का, पौष्टिक खाना खाएं', 'हाइड्रेशन जारी रखें', 'यदि लक्षण बिगड़ें तो निगरानी करें'] },
        { day: 'दिन 6–7', focus: 'सामान्य जीवन में वापसी', actions: ['धीरे-धीरे सामान्य गतिविधियां शुरू करें', 'यदि लक्षण बने रहें तो डॉक्टर से मिलें', 'स्वस्थ आहार और नींद का शेड्यूल बनाए रखें', 'भविष्य के लिए बचे हुए लक्षणों को नोट करें'] },
      ],
    },
    tl: {
      emergencyTitle: '**EMERGENCY CARE PLAN**',
      emergencyBody: 'Huwag sundin ang home care plan. Humingi ng agarang emergency na medikal na tulong.',
      emergencyActions: ['Tumawag ng 911 o pumunta sa pinakamalapit na ER agad', 'Huwag magmaneho ng sarili', 'Manatiling kalmado at humiga kung posible', 'Panatilihing may kasama ka sa lahat ng oras'],
      title: '**7-Araw na Care Plan**',
      focusedOn: 'Nakatuon sa',
      forConditions: 'Para sa',
      warning: '⚠️ Kung lumala ang mga sintomas, humingi agad ng medikal na tulong.',
      moderate: [
        { day: 'Araw 1–2', focus: 'Pahinga at Pagbabantay', actions: ['Magpahinga nang buo, iwasan ang pisikal na pagsisikap', 'Bantayan ang mga sintomas tuwing 4 na oras', 'Manatiling hydrated — hindi bababa sa 8 basong tubig', 'Uminom ng mga inireseta na gamot kung mayroon'] },
        { day: 'Araw 3–4', focus: 'Pagbisita sa Doktor', actions: ['Mag-book at pumunta sa appointment sa doktor', 'Dalhin ang pre-appointment prep summary', 'Kumuha ng inireseta na gamot kung kailangan', 'Ipagpatuloy ang pagmamanman ng temperatura at antas ng sakit'] },
        { day: 'Araw 5–7', focus: 'Pagbabago', actions: ['Sundin nang mahigpit ang plano sa paggamot ng doktor', 'Dahan-dahang bumalik sa magaan na aktibidad kapag mas malusog na', 'Ipagpatuloy ang mga gamot ayon sa reseta', 'Makipag-ugnayan sa tagapag-alaga araw-araw'] },
      ],
      home: [
        { day: 'Araw 1–2', focus: 'Pahinga at Hydrasyon', actions: ['Magpahinga nang sapat — hindi bababa sa 8 oras ng tulog', 'Uminom ng mainit na likido sa buong araw', 'Iwasan ang stress at mabibigat na aktibidad', 'Uminom ng OTC na gamot kung kailangan (ibuprofen/paracetamol)'] },
        { day: 'Araw 3–5', focus: 'Mahinahong Pagbabago', actions: ['Magaan na aktibidad lamang — maikling paglalakad ay okay', 'Kumain ng magaan at masustansyang pagkain', 'Ipagpatuloy ang hydrasyon', 'Bantayan kung lumala ang mga sintomas'] },
        { day: 'Araw 6–7', focus: 'Bumalik sa Normal', actions: ['Dahan-dahang ipagpatuloy ang mga normal na aktibidad', 'Kung nagpapatuloy ang mga sintomas, mag-book ng appointment sa doktor', 'Panatilihin ang malusog na diyeta at iskedyul ng tulog', 'Itala ang anumang natitirang sintomas para sa hinaharap'] },
      ],
    },
    id: {
      emergencyTitle: '**RENCANA PERAWATAN DARURAT**',
      emergencyBody: 'Jangan ikuti rencana perawatan di rumah. Segera cari bantuan medis darurat.',
      emergencyActions: ['Hubungi 119 atau pergi ke UGD terdekat segera', 'Jangan mengemudi sendiri', 'Tetap tenang dan berbaring jika memungkinkan', 'Selalu ada orang yang menemani Anda'],
      title: '**Rencana Perawatan 7 Hari**',
      focusedOn: 'Difokuskan pada',
      forConditions: 'Untuk',
      warning: '⚠️ Jika gejala memburuk, segera cari bantuan medis.',
      moderate: [
        { day: 'Hari 1–2', focus: 'Istirahat & Pemantauan', actions: ['Istirahat total, hindari aktivitas fisik berat', 'Pantau gejala setiap 4 jam', 'Tetap terhidrasi — minimal 8 gelas air', 'Minum obat yang diresepkan jika ada'] },
        { day: 'Hari 3–4', focus: 'Kunjungan Dokter', actions: ['Buat dan hadiri janji dokter', 'Bawa ringkasan persiapan pra-janji', 'Dapatkan obat yang diresepkan jika diperlukan', 'Lanjutkan pemantauan suhu dan tingkat nyeri'] },
        { day: 'Hari 5–7', focus: 'Pemulihan', actions: ['Ikuti rencana perawatan dokter dengan ketat', 'Kembali ke aktivitas ringan secara bertahap hanya jika sudah merasa lebih baik', 'Lanjutkan obat sesuai resep', 'Check-in dengan pengasuh setiap hari'] },
      ],
      home: [
        { day: 'Hari 1–2', focus: 'Istirahat & Hidrasi', actions: ['Istirahat yang cukup — minimal 8 jam tidur', 'Minum cairan hangat sepanjang hari', 'Hindari stres dan aktivitas berat', 'Minum obat OTC jika diperlukan (ibuprofen/paracetamol)'] },
        { day: 'Hari 3–5', focus: 'Pemulihan Ringan', actions: ['Aktivitas ringan saja — jalan kaki singkat tidak apa-apa', 'Makan makanan ringan dan bergizi', 'Lanjutkan hidrasi', 'Pantau jika gejala memburuk'] },
        { day: 'Hari 6–7', focus: 'Kembali Normal', actions: ['Perlahan kembali ke aktivitas normal', 'Jika gejala berlanjut, buat janji dokter', 'Pertahankan pola makan sehat dan jadwal tidur', 'Catat gejala yang tersisa untuk referensi ke depan'] },
      ],
    },
  }

  const P = PLANS[language] || PLANS.en

  if (isEmergency) {
    return `${P.emergencyTitle}\n\n${P.emergencyBody}\n\n${P.emergencyActions.map((a) => `• ${a}`).join('\n')}`
  }

  const days = isModerate ? P.moderate : P.home
  const symptomsNote = symptoms.length > 0 ? `\n${P.focusedOn}: ${symptoms.join(', ')}` : ''
  const conditionsNote = conditions.length > 0 ? `\n${P.forConditions}: ${conditions.join(', ')}` : ''

  return `${P.title}${symptomsNote}${conditionsNote}\n\n` +
    days.map((d) => `**${d.day} — ${d.focus}**\n${d.actions.map((a) => `• ${a}`).join('\n')}`).join('\n\n') +
    `\n\n${P.warning}`
}

/* ── Main agent route ─────────────────────────────────────────── */
export async function POST(req: NextRequest) {
  try {
    const { analysis, language = 'en' } = await req.json() as { analysis: Analysis; language: string }
    if (!analysis) return NextResponse.json({ error: 'Missing analysis' }, { status: 400 })

    const profile = await prisma.userProfile.findUnique({ where: { id: 'default' } })

    const record = await prisma.healthRecord.create({
      data: {
        severity: analysis.severity,
        summary: analysis.summary,
        symptoms: JSON.stringify(analysis.symptoms_detected || []),
        analysis: JSON.stringify(analysis),
      },
    })

    const agentLog: string[] = []

    const userContext = `
Patient health assessment:
- Severity: ${analysis.severity}
- Summary: ${analysis.summary}
- Symptoms: ${analysis.symptoms_detected?.join(', ') || 'none'}
- Conditions: ${analysis.conditions?.join(', ') || 'none'}
- Recommendation: ${analysis.recommendation}
- Language: ${language}

Patient profile:
- Name: ${profile?.name || 'Patient'}
- Email: ${profile?.userEmail || 'not provided'}
- Caregiver email: ${profile?.caregiverEmail || 'not provided'}
- ZIP code: ${profile?.zipCode || 'not provided'}

Your job: run ALL appropriate agents for this patient right now.

ALWAYS run (every check-in):
1. save_health_record
2. get_patient_history
3. generate_care_plan
4. analyze_symptom_trends

For SEE_DOCTOR or EMERGENCY severity, ALSO run:
5. schedule_followup
6. find_nearby_clinics (use ZIP code if available)
7. generate_appointment_prep (email if patient email available)

If medications are mentioned in symptoms/conditions, run:
8. check_medications (email patient if email available)

If email is provided: send_health_report_email
If caregiver email + severity is EMERGENCY or SEE_DOCTOR: send_emergency_alert_email

Be decisive. Run all appropriate tools without asking questions.`

    const messages: Anthropic.MessageParam[] = [{ role: 'user', content: userContext }]

    let iterations = 0
    while (iterations < 15) {
      iterations++
      const response = await client.messages.create({
        model: 'claude-sonnet-4-6',
        max_tokens: 1024,
        system: `You are BridgeHealth's autonomous health response agent. Run all appropriate tools for this patient in the correct order. Be thorough — run every relevant agent. Do not stop early.`,
        tools,
        messages,
      })

      if (response.stop_reason === 'end_turn') break

      const toolResults: Anthropic.ToolResultBlockParam[] = []
      for (const block of response.content) {
        if (block.type === 'tool_use') {
          const result = await executeTool(
            block.name,
            block.input as Record<string, unknown>,
            analysis,
            record.id,
            agentLog,
            language
          )
          toolResults.push({ type: 'tool_result', tool_use_id: block.id, content: result })
        }
      }

      messages.push({ role: 'assistant', content: response.content })
      if (toolResults.length > 0) {
        messages.push({ role: 'user', content: toolResults })
      } else {
        break
      }
    }

    await prisma.healthRecord.update({
      where: { id: record.id },
      data: { agentLog: JSON.stringify(agentLog) },
    })

    const finalRecord = await prisma.healthRecord.findUnique({ where: { id: record.id } })

    return NextResponse.json({
      success: true,
      recordId: record.id,
      agentLog,
      carePlan: finalRecord?.carePlan || null,
      trendAnalysis: finalRecord?.trendAnalysis || null,
      nearbyClinics: finalRecord?.nearbyClinics ? JSON.parse(finalRecord.nearbyClinics) : null,
      appointmentPrep: finalRecord?.appointmentPrep || null,
      medications: finalRecord?.medications ? JSON.parse(finalRecord.medications) : null,
    })
  } catch (err) {
    console.error('Agent error:', err)
    return NextResponse.json({ error: 'Agent failed' }, { status: 500 })
  }
}
