import { EVENT_LIFECYCLE_LABELS, type EventLifecycleState } from '../../types/event'

export function LifecycleTag({ state }: { state: EventLifecycleState }) {
  return <span className={`lifecycle-tag lifecycle-tag--${state}`}>{EVENT_LIFECYCLE_LABELS[state]}</span>
}
