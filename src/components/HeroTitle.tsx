interface HeroTitleProps {
  title: string
}

export default function HeroTitle({ title }: HeroTitleProps) {
  return (
    <h1 className="text-4xl md:text-6xl font-bold text-center mt-8 dark:text-white text-gray-900">
      {title}
    </h1>
  )
}
