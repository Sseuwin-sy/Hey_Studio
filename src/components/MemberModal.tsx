import { motion, AnimatePresence } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import type { Member } from '../data/members'

interface MemberModalProps {
  member: Member | null
  onClose: () => void
  asset: (path: string) => string
}

export function MemberModal({ member, onClose, asset }: MemberModalProps) {
  const { t } = useTranslation()
  const dialogRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!member) return
    const previousFocus = document.activeElement as HTMLElement | null
    document.body.style.overflow = 'hidden'
    window.setTimeout(() => closeRef.current?.focus(), 50)

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
      if (event.key !== 'Tab' || !dialogRef.current) return
      const focusable = dialogRef.current.querySelectorAll<HTMLElement>('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')
      if (!focusable.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKey)
    return () => {
      document.body.style.overflow = ''
      document.removeEventListener('keydown', handleKey)
      previousFocus?.focus()
    }
  }, [member, onClose])

  return (
    <AnimatePresence>
      {member && (
        <motion.div
          className="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(event) => event.target === event.currentTarget && onClose()}
        >
          <motion.div
            ref={dialogRef}
            className="member-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="member-dialog-title"
            initial={{ opacity: 0, scale: 0.94, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            style={{ '--member-accent': member.accent } as React.CSSProperties}
          >
            <button ref={closeRef} className="modal-close" type="button" onClick={onClose} aria-label={t('members.close')}>×</button>
            <div className="modal-portrait">
              <span className="portrait-index">MEMORA / {String(member.id === 'yuju' ? 9 : ['zena','noba','aura','neri','lumi','nabi','xia','yilin'].indexOf(member.id) + 1).padStart(2, '0')}</span>
              <img src={asset(member.image)} alt={member.name} />
            </div>
            <div className="modal-copy">
              <p className="eyebrow">{t('members.profile')}</p>
              <h2 id="member-dialog-title">{member.name}</h2>
              <dl>
                {member.fields.map((field) => (
                  <div key={field} className={field === 'features' || field === 'personality' ? 'profile-wide' : ''}>
                    <dt>{t(`members.${field}`)}</dt>
                    <dd>{t(`profiles.${member.id}.${field}`)}</dd>
                  </div>
                ))}
              </dl>
              <p className="profile-source">SOURCE / MEMBER PROFILES PDF</p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
