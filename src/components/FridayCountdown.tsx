interface FridayCountdownProps {
  message?: string
}

export default function FridayCountdown({ message }: FridayCountdownProps) {
  if (!message) {
    return null
  }
  
  return (
    <p className="text-lg md:text-xl text-center mt-6 dark:text-gray-300 text-gray-600">
      {message}
    </p>
  )
}
