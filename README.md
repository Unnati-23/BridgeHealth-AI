# BridgeHealth AI

**2030 AI Challenge Submission**
**Team:** Unnatitripathi2399
**UN SDG Addressed:** SDG 3 — Good Health and Well-Being
**Hackathon:** 2030 AI Challenge (Submissions closed March 29, 2026)

---

## The Problem

In rural India, Philippines, and Indonesia:

- A patient doesn't know if their chest pain is an emergency or gas
- The nearest doctor is 20–50 km away
- They don't speak English and can't use most health apps
- No one tells them what to say when they finally reach a doctor
- By the time they reach a hospital, it is sometimes too late

**Over 1.4 billion people** in Southeast Asia and South Asia lack consistent access to primary healthcare. Language barriers, distance, cost, and lack of health literacy compound the problem. The result: preventable deaths from conditions like heart attacks, sepsis, and stroke — because no one told the patient it was an emergency.

---

## The Solution

**BridgeHealth AI** is a multilingual, voice-first mobile healthcare AI assistant.

A patient speaks their symptoms in their own language. The AI triages the situation in real time, generates a full personalised care plan, finds nearby hospitals, alerts their caregiver on WhatsApp, and autonomously runs 6 background health agents — all within 30 seconds.

No typing. No English. No doctor required to get started.

---

## UN SDG Alignment

| SDG | Target |
|-----|--------|
| **SDG 3 — Good Health and Well-Being** | 3.8: Achieve universal health coverage, including access to quality essential healthcare services |
| **SDG 3 — Good Health and Well-Being** | 3.d: Strengthen early warning and risk reduction for national and global health risks |
| **SDG 10 — Reduced Inequalities** | 10.2: Empower and promote the social, economic and political inclusion of all, irrespective of language or geography |

---

## Demo Video

> [YouTube Link — 2-minute demo video]youtube link updated

---

## Key Features

### Voice Symptom Assessment
- Speak in Hindi, Tagalog, Bahasa Indonesia, or English
- Live real-time speech-to-text transcript shown on screen
- AI conducts a structured clinical interview using the **SAMPLE framework** (Signs, Allergies, Medications, Past history, Last meal, Events)
- Symptom-specific depth questions before SAMPLE (chest pain → radiates to arm? constant or intermittent?)
- AI speaks every question aloud via TTS — designed for low-literacy users

### AI Medical Triage
- Powered by **Groq LLaMA 3.1 8B Instant** (primary) with **Featherless AI** as automatic fallback
- Classifies every assessment into one of three tiers:
  - **EMERGENCY** — life risk, cannot wait (e.g. chest pain → always emergency, no exceptions)
  - **SEE_DOCTOR** — default for any new undiagnosed symptom
  - **HOME_CARE** — only when patient explicitly confirms prior prescription and stable symptoms
- Returns: summary, conditions list, detected symptoms, actionable recommendation, explanation, care tips, escalation warning signs
- Entire response delivered in the patient's own language

### Emergency Auto-Response
- EMERGENCY classification → auto-redirects to emergency page
- Page speaks the diagnosis and emergency instructions automatically (no tap needed)
- Auto-sends WhatsApp alert to saved caregiver within 1.5 seconds
- Nearest hospitals listed via GPS + OpenStreetMap Nominatim + Haversine distance formula
- Emergency instructions in all 4 languages with correct local emergency numbers (112 India, 911 Philippines, 119 Indonesia)

### 6 Autonomous AI Agents
Every assessment triggers a background agent orchestration call that executes 6 parallel tasks:

| Agent | Function |
|-------|----------|
| **Health Record Agent** | Saves full assessment to timeline; 31 records tracked, severity-coded |
| **Medication Reminder Agent** | Extracts all medications from history; sends daily reminder emails |
| **Follow-up Agent** | Auto-schedules 24-hour follow-up after EMERGENCY or SEE_DOCTOR; sends email to patient + caregiver |
| **Symptom Trend Agent** | Detects recurring patterns across all check-ins; generates AI trend analysis |
| **Nearby Care Finder Agent** | Saves GPS-found clinics from every check-in with Google Maps links |
| **Pre-Appointment Agent** | Generates full doctor visit prep document: symptom timeline, medications, questions to ask, download as .txt |

### Prescription Scanner
- Photograph any handwritten or printed prescription
- Gemini Vision OCR extracts doctor, patient, clinic, all medicines and dosages
- Suggests 40–90% cheaper generic alternatives per medicine
- Shows exact savings in local currency (INR / PHP / IDR / USD)

### Multilingual Throughout
- 4 languages: English, Hindi, Tagalog, Bahasa Indonesia
- Language selection remembered permanently after first open
- Every AI response, every TTS voice, every WhatsApp message, every email — delivered in the patient's chosen language
- Hindi: FonadaLabs ASR used for improved Indian accent accuracy

### Caregiver & Family Alerts
- Save caregiver name + WhatsApp number once
- WhatsApp message pre-filled with patient name, severity badge, symptoms, AI recommendation
- Auto-fires on emergency without any user action
- 24-hour follow-up email sent to both patient and caregiver automatically via Resend

### Medicine Price Database
- 40+ medicines with brand vs generic prices in INR, PHP, IDR, USD
- Automatically matched to diagnosed conditions
- Shown directly on the treatment/care plan page

### Biometric Login (WebAuthn FIDO2)
- Face ID / Touch ID / fingerprint — platform native
- No password ever after first setup
- Falls back gracefully on unsupported devices

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14, React 18, TypeScript, Tailwind CSS |
| UI System | Material Design 3 tokens (custom Tailwind) |
| Database | SQLite via Prisma ORM |
| Medical Triage AI (Primary) | Groq LLaMA 3.1 8B Instant |
| Medical Triage AI (Fallback) | Featherless AI — meta-llama/Llama-3.1-8B-Instruct |
| Agent Orchestration | Anthropic Claude (tool use) |
| Vision AI | Google Gemini 2.5 Flash (image + prescription OCR) |
| Voice Input | Web Speech API + FonadaLabs ASR (Hindi) |
| Voice Output | Web Speech Synthesis API (4 language voices) |
| Email | Resend |
| Maps & Hospitals | Browser Geolocation + OpenStreetMap Nominatim + Haversine formula |
| Auth | WebAuthn FIDO2 (biometric) |
| Cron / Follow-ups | Vercel Cron (24h follow-up emails) |

---

## Architecture

```
User (Voice/Image)
        │
        ▼
  Next.js Frontend (React 18 + TypeScript)
        │
        ├── /api/analyze ──► Groq LLaMA 3.1 (primary)
        │                         │ (on failure)
        │                    Featherless AI (fallback)
        │
        ├── /api/agent ───► Anthropic Claude (tool orchestration)
        │                    ├── save_health_record
        │                    ├── schedule_followup
        │                    ├── send_email_alert (Resend)
        │                    ├── find_nearby_clinics (OpenStreetMap)
        │                    ├── analyse_symptom_trends
        │                    └── generate_appointment_prep
        │
        ├── /api/analyze-image ──► Google Gemini 2.5 Flash (vision)
        │
        ├── /api/scan-prescription ──► Google Gemini 2.5 Flash (OCR)
        │
        └── SQLite (Prisma) ──► Health records, medications, follow-ups
```

**Key design decisions:**
- Dual AI provider (Groq + Featherless) ensures triage never goes offline due to a single provider issue
- Conservative medical prompt: chest pain is always EMERGENCY, no exceptions; HOME_CARE only when patient explicitly confirms prior prescription + stability
- Voice-first architecture: every interaction can be completed by speaking and listening, no reading or typing required
- All agent tasks run in a single orchestrated call, not sequentially — results appear within 3–5 seconds

---

## User Flows

### Flow 1: Voice → Emergency (30 seconds)
1. Tap "Speak Your Symptoms" on home dashboard
2. Speak: *"I have severe chest pain going to my left arm"*
3. AI asks 3 follow-up SAMPLE questions, user responds verbally
4. Analysing page — ripple animation, 4 step cards animate in sequence
5. Groq classifies: **EMERGENCY**
6. Redirects to Emergency page
7. Page auto-speaks: *"Chest pain — possible heart attack. Call 112 immediately."*
8. WhatsApp fires to caregiver automatically
9. Nearest hospitals listed with exact km distances

### Flow 2: Voice → Full Care Plan
1. Speak symptoms → SAMPLE questions → analysis
2. Treatment page loads, speaks diagnosis aloud
3. Severity badge, diagnosis, care tips, medicine prices shown
4. Agent log shows: record saved, email sent, clinics found, prep generated
5. 7-day care plan, WhatsApp share button, downloadable prep document

### Flow 3: Prescription → Generic Savings
1. Photograph prescription on Prescription Scanner
2. Gemini OCR extracts all medicines
3. Generic alternatives shown with % savings
4. Example: Atorvastatin brand ₹850 → generic ₹45 (94% saving)

---

## Getting Started (Local Setup)

### Prerequisites
- Node.js 18+
- npm

### Installation

```bash
git clone https://github.com/your-username/bridgehealth-ai.git
cd bridgehealth-ai
npm install
```

### Environment Variables

Create a `.env.local` file in the root directory:

```env
GROQ_API_KEY=your_groq_api_key
FEATHERLESS_API_KEY=your_featherless_api_key
GEMINI_API_KEY=your_gemini_api_key
ANTHROPIC_API_KEY=your_anthropic_api_key
RESEND_API_KEY=your_resend_api_key
HF_TOKEN=your_huggingface_token
FONDALABS_API_KEY=your_fondalabs_api_key
```

**Where to get keys:**
- Groq: [console.groq.com](https://console.groq.com) — free tier, 14,400 requests/day
- Featherless AI: [featherless.ai](https://featherless.ai) — hackathon sponsored inference
- Gemini: [aistudio.google.com](https://aistudio.google.com)
- Anthropic: [console.anthropic.com](https://console.anthropic.com)
- Resend: [resend.com](https://resend.com)

### Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### Database Setup

```bash
npx prisma db push
```

---

## Project Structure

```
src/
├── app/
│   ├── page.tsx                  # Home dashboard
│   ├── voice/page.tsx            # Voice symptom assessment
│   ├── analyzing/page.tsx        # AI analysis loading screen
│   ├── treatment/page.tsx        # Care plan + results
│   ├── emergency/page.tsx        # Emergency auto-response
│   ├── checkin/page.tsx          # Daily check-in
│   ├── history/page.tsx          # Health record timeline
│   ├── prescription/page.tsx     # Prescription scanner
│   ├── profile/page.tsx          # Personal health record
│   ├── notifications/page.tsx    # Notification settings
│   ├── privacy/page.tsx          # Privacy & security
│   ├── help/page.tsx             # Help & support
│   └── api/
│       ├── analyze/route.ts      # Medical triage (Groq + Featherless)
│       ├── analyze-image/route.ts # Image diagnosis (Gemini)
│       ├── agent/route.ts        # Agent orchestration (Claude)
│       └── agent/followup/route.ts # Follow-up scheduler
├── components/
│   ├── TopBar.tsx
│   ├── SideDrawer.tsx
│   ├── ProfileAvatar.tsx
│   └── ...
└── lib/
    └── prisma.ts
```

---

## Impact

### Who it helps
- Rural patients in India, Philippines, Indonesia — 500M+ people with limited healthcare access
- Non-English speakers who are excluded from existing health apps
- Elderly and low-literacy patients who cannot type or read instructions
- Caregivers and families who need instant alerts when a loved one is in danger

### Why it matters by 2030
SDG 3.8 calls for universal health coverage by 2030. BridgeHealth AI directly addresses the last-mile gap: the patient who lives 40 km from the nearest clinic, speaks only Hindi, and doesn't know whether to wait at home or call for help. For that patient, a 30-second AI triage could be the difference between life and death.

**Estimated impact if deployed at scale:**
- Reduce delayed emergency presentations by identifying EMERGENCY-level symptoms immediately
- Save families thousands of rupees/year through generic medicine alternatives (average 60–90% savings)
- Provide 24/7 health guidance to communities that currently have none
- Reduce unnecessary clinic visits for stable, prescription-managed conditions

---

## AI Providers

| Provider | Role | Why Chosen |
|----------|------|------------|
| **Groq** | Primary medical triage | Fastest inference available (LLaMA 3.1 8B, ~0.3s), free tier, 14,400 req/day |
| **Featherless AI** | Fallback medical triage | Hackathon inference sponsor; OpenAI-compatible endpoint; automatic failover |
| **Anthropic Claude** | Agent orchestration (tool use) | Best-in-class structured tool calling for multi-agent workflows |
| **Google Gemini 2.5 Flash** | Vision (image diagnosis, prescription OCR) | Multimodal, handles handwritten text, fastest vision model |

---

## References

- World Health Organization. (2023). *Primary health care*. WHO. https://www.who.int/health-topics/primary-health-care
- United Nations. (2015). *Sustainable Development Goal 3: Good Health and Well-Being*. https://sdgs.un.org/goals/goal3
- Groq Inc. (2024). *LLaMA 3.1 8B Instant API*. https://console.groq.com
- Featherless AI. (2024). *OpenAI-compatible inference API*. https://featherless.ai
- Meta AI. (2024). *Llama 3.1: Open Foundation and Fine-Tuned Chat Models*. https://llama.meta.com
- Google DeepMind. (2024). *Gemini 2.5 Flash*. https://deepmind.google/technologies/gemini
- Anthropic. (2024). *Claude API Tool Use*. https://docs.anthropic.com
- FIDO Alliance. (2023). *WebAuthn / FIDO2 Specification*. https://fidoalliance.org/fido2
- OpenStreetMap Contributors. (2024). *Nominatim Geocoding API*. https://nominatim.openstreetmap.org
- Resend. (2024). *Email API for developers*. https://resend.com
- FonadaLabs. (2024). *Indic ASR API*. https://fonada.com
- Vercel. (2024). *Next.js 14 + Vercel Cron Jobs*. https://vercel.com/docs/cron-jobs
- World Bank. (2022). *Rural population (% of total population) — India, Philippines, Indonesia*. https://data.worldbank.org

---

## License

MIT License — open source for humanitarian use.

---

*Built for the 2030 AI Challenge · Powered by Groq + Featherless AI · Addressing UN SDG 3: Good Health and Well-Being*
