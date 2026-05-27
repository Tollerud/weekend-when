interface FridayCountdownProps {
  message?: string
}

export default function FridayCountdown({ message }: FridayCountdownProps) {
  if (!message) {
    return null
  }
  
  return (
    <p className="text-lg md:text-xl text-center mt-4 mb-4 dark:text-gray-500 text-gray-500">
      {message}
    </p>
  )
}
