interface FridayCountdownProps {
  message?: string
}

export default function FridayCountdown({ message }: FridayCountdownProps) {
  if (!message) {
    return null
  }
  
  return (
    <p className="eyebrow text-center mt-6 mb-4 text-[var(--theme-muted)] md:text-sm">
      {message}
    </p>
  )
}
