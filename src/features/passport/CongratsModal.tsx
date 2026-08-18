import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import '../../components/dialog.css'

interface CongratsModalProps {
  open: boolean
  passportId: string
  onClose: () => void
}

export function CongratsModal({ open, passportId, onClose }: CongratsModalProps) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) {
      dialog.showModal()
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open])

  return (
    <dialog ref={ref} className="app-dialog" onCancel={onClose} aria-labelledby="congrats-dialog-title">
      <h2 id="congrats-dialog-title">Passport complete! 🎉</h2>
      <p>
        Congratulations — you've filled every category in your wellbeing passport. A fresh, empty passport has
        started for you.
      </p>
      <div className="event-form-actions">
        <Link className="btn btn-primary" to={`/passports/${passportId}`} onClick={onClose}>
          View completed passport
        </Link>
        <button type="button" className="btn btn-secondary" onClick={onClose}>
          Continue
        </button>
      </div>
    </dialog>
  )
}
