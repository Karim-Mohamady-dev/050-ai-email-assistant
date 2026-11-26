import { useEffect, useRef, useState } from 'react'
import {
  Check, Copy, Envelope, Globe, MagnifyingGlass, Trash,
} from '@phosphor-icons/react'
import { useI18n, type Lang } from './i18n.ts'
import {
  composeEmail, countWords, improveEmail, rewriteEmail, summarizeEmail,
  type Mode, type Purpose, type SavedEmail, type Tone,
} from './engine.ts'

const PURPOSES: Purpose[] = ['introduction', 'followUp', 'apology', 'thankYou', 'meeting', 'job', 'sales']
const TONES: Tone[] = ['formal', 'friendly', 'concise', 'warm', 'assertive']
const MODES: Mode[] = ['compose', 'rewrite', 'summarize', 'improve']
const SAVE_KEY = 'mailcraft-emails'
const LANG_KEY = 'mailcraft-lang'

function Tagline({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); obs.disconnect() } },
      { threshold: 0.4 },
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [])
  return (
    <p ref={ref} className="heading-3 mx-auto max-w-2xl text-center text-[#181818]">
      {text.split(' ').map((w, i) => (
        <span key={i} className="inline-block transition-opacity duration-500" style={{ transitionTimingFunction: 'cubic-bezier(0.22,1,0.36,1)', transitionDelay: `${i * 70}ms`, opacity: visible ? 1 : 0.3 }}>
          {w}&nbsp;
        </span>
      ))}
    </p>
  )
}

export default function App() {
  const { lang, setLang, t } = useI18n(LANG_KEY)
  const [mode, setMode] = useState<Mode>('compose')
  const [purpose, setPurpose] = useState<Purpose>('introduction')
  const [tone, setTone] = useState<Tone>('friendly')
  const [recipient, setRecipient] = useState('')
  const [sender, setSender] = useState('')
  const [points, setPoints] = useState('')
  const [inputText, setInputText] = useState('')
  const [loading, setLoading] = useState(false)
  const [subject, setSubject] = useState('')
  const [output, setOutput] = useState('')
  const [notes, setNotes] = useState<string[]>([])
  const [hasResult, setHasResult] = useState(false)
  const [saved, setSaved] = useState<SavedEmail[]>(() => {
    try { return JSON.parse(localStorage.getItem(SAVE_KEY) ?? '[]') as SavedEmail[] } catch { return [] }
  })
  const [search, setSearch] = useState('')
  const [copied, setCopied] = useState(false)
  const [notice, setNotice] = useState('')

  useEffect(() => {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(saved)) } catch { /* ignore */ }
  }, [saved])

  const filtered = saved.filter((s) => `${s.subject} ${s.body}`.toLowerCase().includes(search.toLowerCase()))

  const runTool = () => {
    setLoading(true)
    window.setTimeout(() => {
      const l = lang as Lang
      if (mode === 'compose') {
        const result = composeEmail({
          purpose, tone, recipient: recipient.trim(), sender: sender.trim(),
          points: points.split('\n').map((p) => p.trim()).filter(Boolean),
        }, l)
        setSubject(result.subject)
        setOutput(result.body)
        setNotes([])
      } else if (mode === 'rewrite') {
        const result = rewriteEmail(inputText, tone, l)
        setSubject('')
        setOutput(result.text)
        setNotes(result.changes)
      } else if (mode === 'summarize') {
        const result = summarizeEmail(inputText, l)
        setSubject(t('summary'))
        setOutput(result.map((s) => `• ${s}`).join('\n'))
        setNotes([])
      } else {
        const result = improveEmail(inputText, l)
        setSubject('')
        setOutput(result.text)
        setNotes(result.suggestions)
      }
      setHasResult(true)
      setLoading(false)
    }, 600)
  }

  const copyOutput = async () => {
    try {
      await navigator.clipboard.writeText(subject ? `${subject}\n\n${output}` : output)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch { /* clipboard unavailable */ }
  }

  const saveCurrent = () => {
    if (!output) return
    const entry: SavedEmail = {
      id: `email-${Date.now()}`, mode, subject: subject || t(mode), body: output, createdAt: Date.now(),
    }
    setSaved((prev) => [entry, ...prev])
    setNotice(t('saved'))
    window.setTimeout(() => setNotice(''), 2000)
  }

  const inputCls = 'w-full rounded-xl border border-[#d4d4d4] bg-white px-4 py-3 text-base text-[#181818] outline-none focus:border-[#1D4ED8]'
  const labelCls = 'mb-2 block text-sm font-semibold text-[#181818]'

  return (
    <div className="min-h-screen bg-[#f5f5f5] text-[#181818]">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold">
        {t('skipToContent')}
      </a>
      <header className="sticky top-4 z-20 mx-auto flex max-w-6xl items-center justify-between rounded-2xl border border-[#e5e5e5] bg-white/90 px-4 py-3 shadow-sm backdrop-blur sm:px-6">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1D4ED8] text-white">
            <Envelope size={20} weight="fill" />
          </span>
          <span className="text-xl font-semibold">{t('appName')}</span>
        </div>
        <div className="flex items-center gap-2" role="group" aria-label={t('language')}>
          <Globe size={18} className="text-[#666666]" />
          <button type="button" onClick={() => setLang('en')} className={`rounded-lg px-3 py-2 text-sm font-semibold transition-colors duration-300 ${lang === 'en' ? 'bg-[#1D4ED8] text-white' : 'bg-[#f5f5f5] text-[#181818]'}`}>{t('english')}</button>
          <button type="button" onClick={() => setLang('ar')} className={`rounded-lg px-3 py-2 text-sm font-semibold transition-colors duration-300 ${lang === 'ar' ? 'bg-[#1D4ED8] text-white' : 'bg-[#f5f5f5] text-[#181818]'}`}>{t('arabic')}</button>
        </div>
      </header>

      <main id="main" className="mx-auto max-w-6xl px-4 sm:px-6">
        <section className="py-16 text-center sm:py-24">
          <p className="mx-auto mb-4 inline-flex items-center gap-2 rounded-full bg-[#DBEAFE] px-4 py-2 text-xs font-semibold text-[#1D4ED8]">
            <Envelope size={14} weight="fill" /> {t('demoNote')}
          </p>
          <h1 className="hero-gradient heading-1 mx-auto max-w-2xl">{t('heroTitle')}</h1>
          <p className="body-3 mx-auto mt-4 max-w-2xl text-[#525252]">{t('heroSub')}</p>
        </section>

        <section className="pb-16"><Tagline text={t('tagline')} /></section>

        <section className="pb-16">
          <div className="mb-6 flex flex-wrap gap-2" role="tablist" aria-label={t('yourEmail')}>
            {MODES.map((m) => (
              <button
                key={m}
                type="button"
                role="tab"
                aria-selected={mode === m}
                onClick={() => { setMode(m); setHasResult(false); setOutput(''); setNotes([]); setSubject('') }}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors duration-300 ${mode === m ? 'bg-[#1D4ED8] text-white' : 'border border-[#d4d4d4] bg-white text-[#181818]'}`}
              >
                {t(m)}
              </button>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-[#e5e5e5] bg-white p-6">
              <h2 className="heading-6 mb-6">{t('yourEmail')}</h2>
              {mode === 'compose' ? (
                <>
                  <div className="mb-4">
                    <label htmlFor="purpose" className={labelCls}>{t('purpose')}</label>
                    <select id="purpose" value={purpose} onChange={(e) => setPurpose(e.target.value as Purpose)} className={inputCls}>
                      {PURPOSES.map((p) => <option key={p} value={p}>{t(`purpose${p[0].toUpperCase()}${p.slice(1)}`)}</option>)}
                    </select>
                  </div>
                  <div className="mb-4 grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="recipient" className={labelCls}>{t('recipient')}</label>
                      <input id="recipient" value={recipient} onChange={(e) => setRecipient(e.target.value)} placeholder={t('recipientPlaceholder')} className={inputCls} />
                    </div>
                    <div>
                      <label htmlFor="sender" className={labelCls}>{t('sender')}</label>
                      <input id="sender" value={sender} onChange={(e) => setSender(e.target.value)} placeholder={t('senderPlaceholder')} className={inputCls} />
                    </div>
                  </div>
                  <div className="mb-6">
                    <label htmlFor="points" className={labelCls}>{t('keyPoints')}</label>
                    <textarea id="points" rows={5} value={points} onChange={(e) => setPoints(e.target.value)} placeholder={t('keyPointsPlaceholder')} className={inputCls} />
                  </div>
                </>
              ) : (
                <div className="mb-6">
                  <label htmlFor="inputText" className={labelCls}>{t('emailBody')}</label>
                  <textarea id="inputText" rows={10} value={inputText} onChange={(e) => setInputText(e.target.value)} placeholder={t('emailBodyPlaceholder')} className={inputCls} />
                  <p className="caption-4 mt-2 text-[#666666]">{countWords(inputText)} {t('wordCount')}</p>
                </div>
              )}
              <div className="mb-6">
                <label htmlFor="tone" className={labelCls}>{t('tone')}</label>
                <select id="tone" value={tone} onChange={(e) => setTone(e.target.value as Tone)} className={inputCls}>
                  {TONES.map((tn) => <option key={tn} value={tn}>{t(`tone${tn[0].toUpperCase()}${tn.slice(1)}`)}</option>)}
                </select>
              </div>
              <button
                type="button"
                onClick={runTool}
                disabled={loading || (mode !== 'compose' && !inputText.trim())}
                className="button-md w-full rounded-xl bg-[#1D4ED8] px-3 py-2 text-white transition-colors duration-300 hover:bg-[#1E40AF] disabled:opacity-60"
              >
                {loading ? t('generating') : t('generate')}
              </button>
            </div>

            <div className="rounded-2xl border border-[#e5e5e5] bg-white p-6">
              <h2 className="heading-6 mb-6">{t('output')}</h2>
              {loading && (
                <div className="space-y-4" aria-live="polite">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="skeleton rounded-xl bg-[#f5f5f5] p-4">
                      <div className="mb-2 h-4 w-full rounded bg-[#e5e5e5]" />
                      <div className="h-4 w-2/3 rounded bg-[#e5e5e5]" />
                    </div>
                  ))}
                </div>
              )}
              {!loading && !hasResult && (
                <div className="flex flex-col items-center rounded-2xl border border-dashed border-[#d4d4d4] p-12 text-center">
                  <Envelope size={40} className="mb-4 text-[#1D4ED8]" />
                  <p className="body-3 text-[#525252]">{t('resultEmpty')}</p>
                </div>
              )}
              {!loading && hasResult && (
                <div className="rise-in">
                  {subject && (
                    <p className="mb-2 text-sm font-semibold">
                      {t('subject')}: <span className="font-medium text-[#525252]">{subject}</span>
                    </p>
                  )}
                  <p className="body-3 whitespace-pre-line rounded-xl bg-[#f5f5f5] p-4 text-[#181818]">{output}</p>
                  <p className="caption-4 mt-2 text-[#666666]">{countWords(output)} {t('wordCount')}</p>
                  {notes.length > 0 && (
                    <div className="mt-4">
                      <p className="mb-2 text-sm font-semibold">{t('changesMade')}</p>
                      <ul className="space-y-1 text-sm text-[#525252]">
                        {notes.map((n) => <li key={n} className="flex items-start gap-2"><Check size={16} className="mt-0.5 shrink-0 text-[#1D4ED8]" />{n}</li>)}
                      </ul>
                    </div>
                  )}
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button type="button" onClick={copyOutput} className="flex items-center gap-2 rounded-xl bg-[#f5f5f5] px-4 py-2 text-sm font-semibold transition-colors duration-300">
                      <Copy size={16} /> {copied ? t('copied') : t('copy')}
                    </button>
                    <button type="button" onClick={saveCurrent} className="rounded-xl bg-[#1D4ED8] px-4 py-2 text-sm font-semibold text-white transition-colors duration-300 hover:bg-[#1E40AF]">
                      {t('saveEmail')}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="pb-16" aria-label={t('drafts')}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
            <h2 className="heading-5">{t('drafts')} ({saved.length})</h2>
            {saved.length > 0 && (
              <button type="button" onClick={() => setSaved([])} className="flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm font-semibold text-[#B91C1C] transition-colors duration-300">
                <Trash size={16} /> {t('clearAll')}
              </button>
            )}
          </div>
          <div className="relative mb-4 max-w-md">
            <MagnifyingGlass size={18} className="absolute start-4 top-1/2 -translate-y-1/2 text-[#666666]" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t('searchPlaceholder')} aria-label={t('searchDrafts')} className="w-full rounded-xl border border-[#d4d4d4] bg-white py-3 pe-4 ps-12 text-base outline-none focus:border-[#1D4ED8]" />
          </div>
          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#d4d4d4] bg-white p-8 text-center">
              <p className="body-3 text-[#525252]">{t('draftEmpty')}</p>
            </div>
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2">
              {filtered.map((s) => (
                <li key={s.id} className="rounded-2xl border border-[#e5e5e5] bg-white p-6">
                  <div className="mb-2 flex items-start justify-between gap-2">
                    <h3 className="title-2">{s.subject}</h3>
                    <button type="button" aria-label={t('clearAll')} onClick={() => setSaved((prev) => prev.filter((x) => x.id !== s.id))} className="rounded-lg p-2 text-[#666666] transition-colors duration-300 hover:bg-[#f5f5f5]">
                      <Trash size={16} />
                    </button>
                  </div>
                  <p className="caption-4 mb-3 text-[#666666]">{t(s.mode)}</p>
                  <p className="body-6 mb-4 line-clamp-3 whitespace-pre-line text-[#525252]">{s.body}</p>
                  <button type="button" onClick={() => { setOutput(s.body); setSubject(s.subject); setHasResult(true); setNotes([]); window.scrollTo({ top: 0, behavior: 'smooth' }) }} className="rounded-xl bg-[#f5f5f5] px-3 py-2 text-sm font-semibold transition-colors duration-300">{t('load')}</button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="pb-16" aria-label={t('howTitle')}>
          <h2 className="heading-5 mb-6 text-center">{t('howTitle')}</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="rounded-2xl border border-[#e5e5e5] bg-white p-6">
                <span className="mb-4 flex h-8 w-8 items-center justify-center rounded-full bg-[#1D4ED8] text-sm font-semibold text-white">{n}</span>
                <h3 className="title-2 mb-2">{t(`howStep${n}Title`)}</h3>
                <p className="body-6 text-[#525252]">{t(`howStep${n}Body`)}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-[#e5e5e5] bg-white py-8">
        <p className="caption-5 mx-auto max-w-6xl px-4 text-center text-[#666666] sm:px-6">{t('footerNote')}</p>
      </footer>
      {notice && (
        <p className="fixed bottom-4 left-1/2 -translate-x-1/2 rounded-xl bg-[#181818] px-4 py-2 text-sm font-semibold text-white shadow-lg" role="status">{notice}</p>
      )}
    </div>
  )
}
