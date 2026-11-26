export type Purpose = 'introduction' | 'followUp' | 'apology' | 'thankYou' | 'meeting' | 'job' | 'sales'
export type Tone = 'formal' | 'friendly' | 'concise' | 'warm' | 'assertive'
export type Mode = 'compose' | 'rewrite' | 'summarize' | 'improve'

export type ComposeInput = {
  purpose: Purpose
  tone: Tone
  recipient: string
  sender: string
  points: string[]
}

const GREETINGS: Record<Tone, { en: string; ar: string }> = {
  formal: { en: 'Dear {name},', ar: 'عزيزي {name}،' },
  friendly: { en: 'Hi {name},', ar: 'مرحبا {name}،' },
  concise: { en: 'Hello {name},', ar: 'مرحبا {name}،' },
  warm: { en: 'Hello {name},', ar: 'مرحبا {name}،' },
  assertive: { en: 'Hello {name},', ar: 'مرحبا {name}،' },
}

const CLOSINGS: Record<Tone, { en: string; ar: string }> = {
  formal: { en: 'Kind regards,\n{sender}', ar: 'مع خالص التحية،\n{sender}' },
  friendly: { en: 'Best wishes,\n{sender}', ar: 'مع أطيب التمنيات،\n{sender}' },
  concise: { en: 'Thanks,\n{sender}', ar: 'شكرا،\n{sender}' },
  warm: { en: 'Warm regards,\n{sender}', ar: 'مع أطيب التحيات،\n{sender}' },
  assertive: { en: 'Regards,\n{sender}', ar: 'مع التحية،\n{sender}' },
}

const SUBJECTS: Record<Purpose, { en: string; ar: string }> = {
  introduction: { en: 'Introduction', ar: 'تعريف' },
  followUp: { en: 'Following up', ar: 'متابعة' },
  apology: { en: 'Apology and next steps', ar: 'اعتذار وخطوات تالية' },
  thankYou: { en: 'Thank you', ar: 'شكرا لك' },
  meeting: { en: 'Request for a short meeting', ar: 'طلب اجتماع قصير' },
  job: { en: 'Application', ar: 'طلب توظيف' },
  sales: { en: 'A quick idea for your team', ar: 'فكرة سريعة لفريقك' },
}

const OPENERS: Record<Purpose, { en: string; ar: string }> = {
  introduction: {
    en: 'I am writing to introduce myself and to start a conversation about working together.',
    ar: 'أكتب إليك لأعرف بنفسي وأبدأ حوارا حول العمل معا.',
  },
  followUp: {
    en: 'I wanted to follow up on my earlier message and check whether you had a chance to look at it.',
    ar: 'أردت متابعة رسالتي السابقة والاطمئنان إن كنت قد اطلعت عليها.',
  },
  apology: {
    en: 'I am sorry for the inconvenience, and I want to make this right.',
    ar: 'أعتذر عن الإزعاج وأريد تصحيح الأمر.',
  },
  thankYou: {
    en: 'Thank you for your time and for the help you gave me.',
    ar: 'شكرا لوقتك وللمساعدة التي قدمتها لي.',
  },
  meeting: {
    en: 'I would like to request a short meeting to discuss a few points with you.',
    ar: 'أود طلب اجتماع قصير لمناقشة بعض النقاط معك.',
  },
  job: {
    en: 'I am applying for the role and would like to share why I am a good fit.',
    ar: 'أتقدم للوظيفة وأود مشاركة سبب كوني مناسبا لها.',
  },
  sales: {
    en: 'I noticed your team works on this area, and I have a short idea that may help.',
    ar: 'لاحظت أن فريقك يعمل في هذا المجال، ولدي فكرة قصيرة قد تساعد.',
  },
}

export function composeEmail(input: ComposeInput, lang: 'en' | 'ar'): { subject: string; body: string } {
  const greeting = GREETINGS[input.tone][lang].replace('{name}', input.recipient || (lang === 'ar' ? 'صديقي' : 'there'))
  const opener = OPENERS[input.purpose][lang]
  const points = input.points.map((p) => (lang === 'ar' ? `• ${p}` : `• ${p}`)).join('\n')
  const closing = CLOSINGS[input.tone][lang].replace('{sender}', input.sender || (lang === 'ar' ? 'مع التحية' : 'Best'))
  const body = points ? `${greeting}\n\n${opener}\n\n${points}\n\n${closing}` : `${greeting}\n\n${opener}\n\n${closing}`
  return { subject: SUBJECTS[input.purpose][lang], body }
}

export function rewriteEmail(text: string, tone: Tone, lang: 'en' | 'ar'): { text: string; changes: string[] } {
  const changes: string[] = []
  let out = text.replace(/[ \t]{2,}/g, ' ')
  if (out !== text) changes.push(lang === 'ar' ? 'تمت إزالة المسافات الزائدة' : 'Removed extra spaces')
  out = out.replace(/\s+([,.!?])/g, '$1')
  const sentences = out.split(/(?<=[.!?])\s+/)
  const fixed = sentences.map((s) => {
    const trimmed = s.trim()
    if (!trimmed) return trimmed
    const first = trimmed.charAt(0).toUpperCase() + trimmed.slice(1)
    return first
  })
  const joined = fixed.join(' ')
  if (joined !== out) {
    changes.push(lang === 'ar' ? 'تم تصحيح بداية الجمل' : 'Fixed sentence beginnings')
    out = joined
  }
  if (!/[.!?]$/.test(out.trim())) {
    out = `${out.trim()}.`
    changes.push(lang === 'ar' ? 'تمت إضافة نقطة في النهاية' : 'Added a full stop at the end')
  }
  if (tone === 'formal') {
    out = out.replace(/\bhi\b/gi, 'Hello').replace(/\bthanks\b/gi, 'Thank you')
    changes.push(lang === 'ar' ? 'تمت صياغة التحية بشكل رسمي' : 'Made the greeting formal')
  }
  if (tone === 'concise') {
    const words = out.split(/\s+/)
    if (words.length > 60) {
      changes.push(lang === 'ar' ? 'الرسالة طويلة، فكر في تقصيرها' : 'The email is long, consider shortening it')
    }
  }
  if (changes.length === 0) {
    changes.push(lang === 'ar' ? 'النص واضح بالفعل، لا تغييرات ضرورية' : 'The text is already clear, no changes needed')
  }
  return { text: out, changes }
}

export function summarizeEmail(text: string, lang: 'en' | 'ar'): string[] {
  const sentences = text
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 3)
  const actionWords = lang === 'ar'
    ? ['أرجو', 'يرجى', 'نحتاج', 'موعد', 'اجتماع', 'قرار', 'مهم']
    : ['please', 'need', 'meeting', 'decide', 'important', 'deadline', 'action']
  const scored = sentences.map((s) => ({
    s,
    score: actionWords.some((w) => s.toLowerCase().includes(w)) ? 2 : 0,
  }))
  const picked = scored
    .map((item, i) => ({ ...item, i }))
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .slice(0, 3)
    .sort((a, b) => a.i - b.i)
    .map((item) => item.s)
  return picked.length > 0 ? picked : [lang === 'ar' ? 'لا توجد جمل كافية للتلخيص.' : 'Not enough sentences to summarize.']
}

export function improveEmail(text: string, lang: 'en' | 'ar'): { text: string; suggestions: string[] } {
  const suggestions: string[] = []
  let out = text.replace(/[ \t]{2,}/g, ' ')
  if (out !== text) suggestions.push(lang === 'ar' ? 'أزل المسافات المزدوجة' : 'Remove double spaces')
  const hasGreeting = /^(hi|hello|dear|مرحبا|عزيزي)/i.test(out.trim())
  if (!hasGreeting) {
    suggestions.push(lang === 'ar' ? 'أضف تحية في البداية مثل: مرحبا' : 'Add a greeting at the start, for example: Hello')
  }
  const hasClosing = /(regards|thanks|thank you|شكرا|مع التحية)/i.test(out)
  if (!hasClosing) {
    suggestions.push(lang === 'ar' ? 'أضف خاتمة مثل: مع التحية' : 'Add a closing line, for example: Kind regards')
  }
  const sentences = out.split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter(Boolean)
  const long = sentences.filter((s) => s.split(/\s+/).length > 28)
  if (long.length > 0) {
    suggestions.push(lang === 'ar' ? 'قسّم الجمل الطويلة إلى جملتين أقصر' : 'Split long sentences into two shorter ones')
  }
  const fixed = sentences.map((s) => s.charAt(0).toUpperCase() + s.slice(1)).join(' ')
  if (fixed !== out.trim()) {
    out = fixed
    suggestions.push(lang === 'ar' ? 'تم تصحيح بداية الجمل' : 'Fixed sentence beginnings')
  }
  if (suggestions.length === 0) {
    suggestions.push(lang === 'ar' ? 'الرسالة جيدة، لا ملاحظات' : 'The email reads well, no notes')
  }
  return { text: out, suggestions }
}

export function countWords(text: string): number {
  return text.split(/\s+/).filter(Boolean).length
}

export type SavedEmail = {
  id: string
  mode: Mode
  subject: string
  body: string
  createdAt: number
}
