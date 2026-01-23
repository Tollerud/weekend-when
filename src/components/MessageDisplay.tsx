interface MessageDisplayProps {
  message: string
}

export default function MessageDisplay({ message }: MessageDisplayProps) {
  return (
    <p className="text-xl md:text-2xl text-center dark:text-gray-200 text-gray-700">
      {message}
    </p>
  )
}
