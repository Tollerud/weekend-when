'use client'

import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion, useAnimation } from 'framer-motion'

const HOLD_DURATION_MS = 600
const FILL_DURATION_S = 3.2
const BUBBLE_RISE_DURATION_S = 2

const BUBBLES = [
  { size: 6, left: '12%', delay: 0, shade: 'light' as const },
  { size: 10, left: '28%', delay: 0.2, shade: 'dark' as const },
  { size: 4, left: '45%', delay: 0.4, shade: 'base' as const },
  { size: 8, left: '62%', delay: 0.1, shade: 'light' as const },
  { size: 5, left: '78%', delay: 0.35, shade: 'dark' as const },
  { size: 7, left: '18%', delay: 0.5, shade: 'base' as const },
  { size: 9, left: '55%', delay: 0.25, shade: 'light' as const },
  { size: 4, left: '88%', delay: 0.6, shade: 'dark' as const },
  { size: 6, left: '35%', delay: 0.15, shade: 'light' as const },
  { size: 8, left: '72%', delay: 0.45, shade: 'base' as const },
  { size: 5, left: '5%', delay: 0.3, shade: 'dark' as const },
  { size: 7, left: '22%', delay: 0.55, shade: 'light' as const },
  { size: 3, left: '38%', delay: 0.08, shade: 'base' as const },
  { size: 9, left: '52%', delay: 0.42, shade: 'dark' as const },
  { size: 6, left: '68%', delay: 0.18, shade: 'light' as const },
  { size: 4, left: '82%', delay: 0.48, shade: 'base' as const },
  { size: 8, left: '95%', delay: 0.62, shade: 'dark' as const },
  { size: 5, left: '8%', delay: 0.12, shade: 'light' as const },
  { size: 10, left: '42%', delay: 0.28, shade: 'base' as const },
  { size: 4, left: '58%', delay: 0.52, shade: 'dark' as const },
  { size: 7, left: '75%', delay: 0.05, shade: 'light' as const },
  { size: 6, left: '92%', delay: 0.38, shade: 'base' as const },
  { size: 5, left: '15%', delay: 0.65, shade: 'dark' as const },
  { size: 8, left: '32%', delay: 0.22, shade: 'light' as const },
  { size: 4, left: '48%', delay: 0.45, shade: 'base' as const },
  { size: 7, left: '65%', delay: 0.15, shade: 'dark' as const },
  { size: 5, left: '85%', delay: 0.58, shade: 'light' as const },
]

interface BeerBottlesIconProps {
  className?: string
  style?: React.CSSProperties
}

export default function BeerBottlesIcon({ className, style }: BeerBottlesIconProps) {
  const controlsLeft = useAnimation()
  const controlsRight = useAnimation()
  const controlsWhite = useAnimation()
  const holdTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [showBeerFill, setShowBeerFill] = useState(false)

  const clearHoldTimer = () => {
    if (holdTimerRef.current) {
      clearTimeout(holdTimerRef.current)
      holdTimerRef.current = null
    }
  }

  const handlePointerDown = () => {
    clearHoldTimer()
    holdTimerRef.current = setTimeout(() => {
      holdTimerRef.current = null
      setShowBeerFill(true)
    }, HOLD_DURATION_MS)
  }

  const handlePointerUp = () => {
    clearHoldTimer()
    setShowBeerFill(false)
  }
  const handlePointerLeave = () => {
    clearHoldTimer()
    setShowBeerFill(false)
  }

  useEffect(() => {
    let loopTimer: number | undefined

    async function sequence() {
      // Reset
      await Promise.all([
        controlsLeft.set({ x: -500, rotate: -20, opacity: 0 }),
        controlsRight.set({ x: 500, rotate: 20, opacity: 0 }),
        controlsWhite.set({ pathLength: 0, opacity: 0 }),
      ])

      // Slide in
      await Promise.all([
        controlsLeft.start({
          x: 0,
          rotate: 5,
          opacity: 1,
          transition: { duration: 0.9, ease: 'easeOut' },
        }),
        controlsRight.start({
          x: 0,
          rotate: -5,
          opacity: 1,
          transition: { duration: 0.9, ease: 'easeOut' },
        }),
      ])

      // FAST CHEERS TAP + IMPACT NUDGE
      await Promise.all([
        controlsLeft.start({
          rotate: -5,
          x: 6,
          transition: { duration: 0.12, ease: 'easeInOut' },
        }),
        controlsRight.start({
          rotate: 5,
          x: -6,
          transition: { duration: 0.12, ease: 'easeInOut' },
        }),
      ])

      // Return from impact
      await Promise.all([
        controlsLeft.start({
          rotate: 5,
          x: 0,
          transition: { duration: 0.12, ease: 'easeOut' },
        }),
        controlsRight.start({
          rotate: -5,
          x: 0,
          transition: { duration: 0.12, ease: 'easeOut' },
        }),
      ])

      // FINAL SETTLE APART (relaxed pose)
      await Promise.all([
        controlsLeft.start({
          x: -18,
          rotate: 3,
          transition: { duration: 0.4, ease: 'easeOut' },
        }),
        controlsRight.start({
          x: 18,
          rotate: -3,
          transition: { duration: 0.4, ease: 'easeOut' },
        }),
      ])

      // Reveal white strokes
      await controlsWhite.start({
        pathLength: 1,
        opacity: 1,
        transition: { duration: 1, ease: 'easeInOut' },
      })

      // Idle loop (around settled position)
      loopTimer = window.setInterval(async () => {
        await Promise.all([
          controlsLeft.start({ rotate: 1, transition: { duration: 0.3 } }),
          controlsRight.start({ rotate: -1, transition: { duration: 0.3 } }),
        ])
        await Promise.all([
          controlsLeft.start({ rotate: 3, transition: { duration: 0.3 } }),
          controlsRight.start({ rotate: -3, transition: { duration: 0.3 } }),
        ])
      }, 6000)
    }

    sequence()
    return () => {
      if (loopTimer !== undefined) {
        window.clearInterval(loopTimer)
      }
    }
  }, [controlsLeft, controlsRight, controlsWhite])

  const beerFillOverlay =
    typeof document !== 'undefined' &&
    showBeerFill &&
    createPortal(
      <motion.div
        className="fixed inset-0 z-[9999] pointer-events-none"
        aria-hidden
        initial={{ opacity: 1 }}
      >
        <motion.div
          className="absolute bottom-0 left-0 right-0 w-full origin-bottom flex flex-col-reverse"
          initial={{ height: 0 }}
          animate={{ height: '100vh' }}
          transition={{ duration: FILL_DURATION_S, ease: 'easeOut' }}
        >
          <div className="relative w-full flex-[0_0_85%] overflow-hidden" style={{ backgroundColor: '#f59e0b' }}>
            {BUBBLES.map((bubble, i) => {
              const bg =
                bubble.shade === 'light'
                  ? '#fbbf24'
                  : bubble.shade === 'dark'
                    ? '#ea580c'
                    : 'rgba(255,255,255,0.25)'
              return (
                <motion.div
                  key={i}
                  className="absolute rounded-full"
                  style={{
                    left: bubble.left,
                    bottom: 0,
                    width: bubble.size,
                    height: bubble.size,
                    backgroundColor: bg,
                  }}
                  initial={{ y: 0, opacity: 0.8 }}
                  animate={{ y: '-120vh', opacity: 0.5 }}
                  transition={{
                    duration: BUBBLE_RISE_DURATION_S,
                    delay: bubble.delay,
                    repeat: Infinity,
                    repeatDelay: 0.05,
                  }}
                />
              )
            })}
          </div>
          <div className="w-full flex-[0_0_15%]" style={{ backgroundColor: '#fef3c7' }} />
        </motion.div>
      </motion.div>,
      document.body
    )

  return (
    <>
      <motion.svg
        width="1444"
        height="1454"
        viewBox="0 0 1444 1454"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        style={{ ...style, overflow: 'visible', touchAction: 'manipulation' }}
        role="img"
        aria-label="Beer Bottles"
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerLeave}
        onPointerCancel={handlePointerUp}
      >
      <title>Beer Bottles</title>
      <g id="Page-1" stroke="none" strokeWidth="1" fill="none" fillRule="evenodd">
        <g id="Beer-Bottles" transform="translate(0.724520, 0.955145)" fillRule="nonzero">
          {/* RIGHT BOTTLE */}
          <motion.g animate={controlsRight}>
            <g transform="translate(737.751548, 133.768045)" fill="currentColor">
              <path d="M172.223932,976.47681 C145.023932,886.07681 118.023932,795.67681 90.4239324,705.37681 C83.0239324,681.07681 80.9239324,656.57681 84.2239324,631.77681 C88.0239324,602.97681 93.1239324,574.37681 96.9239324,545.57681 C98.8239324,530.77681 101.423932,515.47681 99.3239324,500.97681 C95.0239324,469.97681 87.8239324,439.27681 81.8239324,408.47681 C79.5239324,396.97681 76.9239324,385.57681 74.8239324,374.07681 C72.1239324,359.37681 70.0239324,344.47681 67.2239324,329.77681 C64.5239324,315.97681 60.8239324,302.37681 58.3239324,288.47681 C54.3239324,266.87681 51.0239324,245.07681 47.0239324,223.47681 C42.8239324,200.87681 38.0239324,178.47681 33.7239324,155.87681 C30.8239324,140.47681 31.9239324,121.17681 21.1239324,108.77681 C17.1239324,104.17681 12.7239324,98.9768101 13.1239324,92.9768101 C13.4239324,88.4768101 16.0239324,83.1768101 12.6239324,80.1768101 C10.4239324,78.2768101 6.9239324,78.5768101 4.5239324,76.8768101 C2.3239324,75.2768101 1.6239324,72.4768101 1.2239324,69.8768101 C0.123932399,62.1768101 -1.0760676,51.5768101 1.7239324,44.0768101 C3.8239324,38.3768101 10.1239324,34.3768101 15.7239324,32.0768101 C27.0239324,27.4768101 38.4239324,23.0768101 50.1239324,19.6768101 C75.5239324,12.1768101 101.223932,5.77681014 127.423932,0.976810136 C151.823932,-3.52318986 162.223932,7.97681014 169.823932,26.1768101 C171.223932,29.4768101 170.523932,32.1768101 167.823932,35.0768101 C162.123932,40.9768101 162.223932,41.3768101 168.023932,47.5768101 C173.323932,53.2768101 175.223932,59.3768101 172.823932,66.9768101 C171.823932,70.2768101 171.923932,74.4768101 173.023932,77.7768101 C179.923932,97.2768101 187.023932,116.77681 194.523932,136.17681 C200.023932,150.17681 206.523932,163.77681 212.123932,177.77681 C218.023932,192.17681 223.323932,206.77681 229.023932,221.27681 C240.523932,250.17681 252.123932,278.97681 263.623932,307.77681 C268.723932,320.47681 273.723932,333.17681 278.823932,345.87681 C286.023932,363.77681 293.623932,381.57681 300.423932,399.57681 C309.423932,423.47681 320.823932,446.27681 337.523932,466.07681 C355.323932,487.27681 374.523932,507.37681 393.323932,527.87681 C415.623932,552.17681 431.723932,579.37681 441.423932,610.67681 C467.123932,693.97681 491.223932,777.77681 518.623932,860.77681 C549.623932,954.47681 576.323932,1049.37681 605.023932,1143.77681 C610.523932,1161.87681 611.923932,1180.47681 612.423932,1199.27681 C612.623932,1205.27681 613.523932,1211.77681 611.623932,1217.27681 C606.823932,1231.27681 596.323932,1241.57681 582.423932,1247.47681 C564.123932,1255.27681 545.523932,1262.67681 526.323932,1268.17681 C464.423932,1285.87681 402.723932,1304.07681 339.423932,1316.67681 C315.323932,1321.47681 294.323932,1315.77681 279.023932,1296.57681 C267.723932,1282.37681 259.223932,1266.87681 254.023932,1249.27681 C227.023932,1158.07681 199.423932,1067.37681 172.223932,976.47681 C172.123932,976.47681 172.223932,976.47681 172.223932,976.47681 Z" />
            </g>
          </motion.g>

          {/* LEFT BOTTLE */}
          <motion.g animate={controlsLeft}>
            <g transform="translate(68.187539, 0.000000)" fill="currentColor">
              <path d="M440.587941,976.744855 C413.287941,1067.54486 385.687941,1158.34486 358.787941,1249.24486 C353.587941,1266.74486 345.087941,1282.34486 333.787941,1296.54486 C318.487941,1315.74486 297.487941,1321.44486 273.387941,1316.64486 C210.087941,1304.04486 148.387941,1285.84486 86.4879407,1268.14486 C67.3879407,1262.64486 48.6879407,1255.24486 30.3879407,1247.44486 C16.5879407,1241.54486 6.08794069,1231.24486 1.18794069,1217.24486 C-0.712059307,1211.74486 0.187940693,1205.24486 0.387940693,1199.24486 C0.887940693,1180.54486 2.28794069,1161.94486 7.78794069,1143.74486 C36.4879407,1049.34486 63.1879407,954.444855 94.1879407,860.744855 C121.587941,777.844855 145.687941,694.044855 171.387941,610.644855 C181.087941,579.344855 197.187941,552.144855 219.487941,527.844855 C238.287941,507.444855 257.387941,487.244855 275.287941,466.044855 C291.987941,446.244855 303.387941,423.444855 312.387941,399.544855 C319.187941,381.544855 326.787941,363.744855 333.987941,345.844855 C339.087941,333.144855 344.087941,320.444855 349.187941,307.744855 C360.687941,278.944855 372.287941,250.144855 383.787941,221.244855 C389.487941,206.744855 394.887941,192.144855 400.687941,177.744855 C406.387941,163.844855 412.887941,150.144855 418.287941,136.144855 C425.887941,116.844855 432.887941,97.3448553 439.787941,77.7448553 C440.987941,74.4448553 441.087941,70.2448553 439.987941,66.9448553 C437.587941,59.3448553 439.487941,53.2448553 444.787941,47.5448553 C450.487941,41.3448553 450.587941,41.0448553 444.987941,35.0448553 C442.187941,32.1448553 441.587941,29.4448553 442.987941,26.1448553 C450.587941,7.94485533 461.087941,-3.45514467 485.387941,0.944855326 C511.587941,5.74485533 537.287941,12.1448553 562.687941,19.6448553 C574.387941,23.1448553 585.787941,27.5448553 597.087941,32.0448553 C602.687941,34.3448553 608.987941,38.3448553 611.087941,44.0448553 C613.887941,51.5448553 612.687941,62.1448553 611.587941,69.8448553 C611.187941,72.4448553 610.587941,75.3448553 608.287941,76.8448553 C605.887941,78.5448553 602.387941,78.1448553 600.187941,80.1448553 C596.787941,83.1448553 599.387941,88.4448553 599.687941,92.9448553 C600.087941,98.9448553 595.687941,104.144855 591.687941,108.744855 C580.887941,121.144855 582.087941,140.444855 579.087941,155.844855 C574.787941,178.444855 569.987941,200.844855 565.787941,223.444855 C561.787941,245.044855 558.587941,266.844855 554.487941,288.444855 C551.887941,302.244855 548.187941,315.944855 545.587941,329.744855 C542.787941,344.444855 540.687941,359.244855 537.987941,374.044855 C535.887941,385.544855 533.187941,397.044855 530.987941,408.444855 C524.887941,439.244855 517.787941,469.944855 513.487941,500.944855 C511.487941,515.444855 513.987941,530.844855 515.887941,545.544855 C519.587941,574.344855 524.787941,602.944855 528.587941,631.744855 C531.787941,656.544855 529.787941,681.044855 522.387941,705.344855 C494.687941,795.944855 467.687941,886.344855 440.587941,976.744855 C440.487941,976.744855 440.587941,976.744855 440.587941,976.744855 Z" />
            </g>
          </motion.g>

          {/* WHITE CHEERS LINES */}
          <motion.path
            d="M189.67548,433.544855 C184.77548,433.544855 179.77548,432.144855 175.27548,429.344855 L68.7754802,361.744855 C56.1754802,353.744855 52.4754802,337.144855 60.4754802,324.544855 C68.4754802,312.044855 85.0754802,308.244855 97.6754802,316.244855 L204.17548,383.844855 C216.77548,391.844855 220.47548,408.444855 212.47548,421.044855 C207.37548,429.144855 198.57548,433.544855 189.67548,433.544855 Z"
            fill="currentColor"
            className="fill-black dark:fill-white"
            animate={controlsWhite}
          />
          <motion.path
            d="M26.9754802,638.144855 C17.2754802,638.144855 7.87548018,632.944855 3.07548018,623.744855 C-3.82451982,610.544855 1.27548018,594.344855 14.4754802,587.444855 L126.27548,528.944855 C139.37548,522.044855 155.77548,527.144855 162.57548,540.344855 C169.47548,553.544855 164.37548,569.744855 151.17548,576.644855 L39.4754802,635.044855 C35.4754802,637.144855 31.1754802,638.144855 26.9754802,638.144855 Z"
            fill="currentColor"
            className="fill-black dark:fill-white"
            animate={controlsWhite}
          />
          <motion.path
            d="M1289.47548,686.244855 C1274.67548,686.244855 1262.57548,674.244855 1262.57548,659.344855 C1262.57548,644.444855 1274.57548,632.444855 1289.47548,632.344855 L1415.67548,632.044855 C1415.67548,632.044855 1415.67548,632.044855 1415.77548,632.044855 C1430.57548,632.044855 1442.67548,644.044855 1442.67548,658.944855 C1442.67548,673.844855 1430.67548,685.844855 1415.77548,685.944855 L1289.47548,686.244855 C1289.47548,686.244855 1289.47548,686.244855 1289.47548,686.244855 Z"
            fill="currentColor"
            className="fill-black dark:fill-white"
            animate={controlsWhite}
          />
          <motion.path
            d="M1218.77548,566.444855 C1214.27548,566.444855 1209.67548,565.344855 1205.37548,562.844855 C1192.47548,555.444855 1187.97548,538.944855 1195.37548,526.044855 L1258.17548,416.644855 C1265.57548,403.744855 1281.97548,399.244855 1294.97548,406.644855 C1307.87548,414.044855 1312.37548,430.544855 1304.97548,443.444855 L1242.17548,552.844855 C1237.17548,561.544855 1228.17548,566.444855 1218.77548,566.444855 Z"
            fill="currentColor"
            className="fill-black dark:fill-white"
            animate={controlsWhite}
          />
        </g>
      </g>
    </motion.svg>
      {beerFillOverlay}
    </>
  )
}

