import { motion } from 'framer-motion'

/** Rustig laadscherm in de huisstijl. */
export default function Splash({ label }: { label: string }) {
  return (
    <div className="grid min-h-dvh place-items-center">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }} className="flex flex-col items-center gap-3">
        <span className="grid size-10 place-items-center rounded-xl bg-rose text-lg font-extrabold text-white shadow-lift">V</span>
        <p className="flex items-center gap-2 text-sm font-semibold text-ink-soft">
          <span className="relative flex size-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose/60" /><span className="relative inline-flex size-2 rounded-full bg-rose" /></span>
          {label}
        </p>
      </motion.div>
    </div>
  )
}
