import { useState, type FormEvent } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Loader2 } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { EASE, btnPrimary, inputCls } from '../components/ui'

/** Inloggen voor de gedeelde database. Accounts maak je aan in het Supabase-dashboard. */
export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!supabase || busy) return
    setBusy(true); setError(null)
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    setBusy(false)
    if (error) setError(error.message === 'Invalid login credentials' ? 'E-mailadres of wachtwoord klopt niet.' : error.message)
  }

  return (
    <div className="grid min-h-dvh place-items-center px-4">
      <motion.div initial={{ opacity: 0, y: 16, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ duration: 0.5, ease: EASE }} className="w-[min(420px,100%)] rounded-[1.5rem] bg-ground-deep/70 p-1.5 shadow-deep">
        <div className="rounded-[1.125rem] bg-surface px-8 py-8 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] max-md:px-6">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-rose text-lg font-extrabold text-white shadow-lift">V</span>
            <div>
              <p className="text-[15px] leading-tight font-bold">MT Velserduin</p>
              <p className="text-[12px] leading-tight text-ink-faint">Actie- & besluitenlijst</p>
            </div>
          </div>
          <h1 className="mt-6 text-2xl font-bold tracking-tight">Inloggen</h1>
          <p className="mt-1 text-sm text-ink-soft">De vergadertafel is gedeeld met het MT. Log in met je account.</p>
          <form onSubmit={submit} className="mt-6 space-y-3">
            <label className="block">
              <span className="mb-1 block text-[12px] font-semibold text-ink-faint">E-mailadres</span>
              <input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} placeholder="naam@zorgbalans.nl" />
            </label>
            <label className="block">
              <span className="mb-1 block text-[12px] font-semibold text-ink-faint">Wachtwoord</span>
              <input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className={inputCls} />
            </label>
            {error && <p className="rounded-lg bg-danger-soft px-3 py-2 text-[13px] font-semibold text-danger">{error}</p>}
            <button type="submit" disabled={busy || !email || !password} className={`${btnPrimary} mt-2 w-full`}>
              {busy ? <Loader2 className="size-4 animate-spin" /> : <ArrowRight className="size-4" strokeWidth={2.4} />}
              {busy ? 'Even geduld…' : 'Inloggen'}
            </button>
          </form>
          <p className="mt-5 text-[12px] text-ink-faint">Nog geen account? Vraag de beheerder van de vergadertafel.</p>
        </div>
      </motion.div>
    </div>
  )
}
