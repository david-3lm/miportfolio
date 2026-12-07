import { useEffect, useRef } from 'react'

const CHARS = '0123456789ABCDEF$#<>/{}[]+*=&%^01'
const COLORS = ['#7fa7c9', '#a9c7e2', '#e8a94b', '#8ba888']
const MAX_PARTICLES = 120
const SPAWN_PER_MOVE = 1

function rand(min, max) {
  return Math.random() * (max - min) + min
}

function pick(arr) {
  return arr[(Math.random() * arr.length) | 0]
}

export default function MouseFx() {
  const canvasRef = useRef(null)
  const glowRef = useRef(null)
  const particlesRef = useRef([])
  const mouseRef = useRef({ x: 0, y: 0, active: false })
  const rafRef = useRef(0)
  const reduceRef = useRef(false)

  useEffect(() => {
    const canvas = canvasRef.current
    const glow = glowRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const syncMotion = () => {
      reduceRef.current = mq.matches
      if (reduceRef.current) {
        particlesRef.current = []
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        if (glow) glow.style.opacity = '0'
      }
    }
    syncMotion()
    mq.addEventListener('change', syncMotion)

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(window.innerWidth * dpr)
      canvas.height = Math.floor(window.innerHeight * dpr)
      canvas.style.width = `${window.innerWidth}px`
      canvas.style.height = `${window.innerHeight}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)

    const spawn = (x, y) => {
      const particles = particlesRef.current
      for (let i = 0; i < SPAWN_PER_MOVE; i++) {
        particles.push({
          x: x + rand(-18, 18),
          y: y + rand(-18, 18),
          char: pick(CHARS),
          color: pick(COLORS),
          size: rand(10, 16),
          alpha: rand(0.35, 0.75),
          life: 1,
          decay: rand(0.008, 0.018),
          vx: rand(-0.35, 0.35),
          vy: rand(-0.6, -0.1),
        })
      }
      if (particles.length > MAX_PARTICLES) {
        particles.splice(0, particles.length - MAX_PARTICLES)
      }
    }

    const onMove = (e) => {
      mouseRef.current.x = e.clientX
      mouseRef.current.y = e.clientY
      mouseRef.current.active = true
      if (glow) {
        glow.style.opacity = '1'
        glow.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`
      }
      if (!reduceRef.current) spawn(e.clientX, e.clientY)
    }

    const onLeave = () => {
      mouseRef.current.active = false
      if (glow) glow.style.opacity = '0'
    }

    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseleave', onLeave)

    const tick = () => {
      const w = window.innerWidth
      const h = window.innerHeight
      ctx.clearRect(0, 0, w, h)

      const particles = particlesRef.current
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i]
        p.x += p.vx
        p.y += p.vy
        p.life -= p.decay
        if (p.life <= 0) {
          particles.splice(i, 1)
          continue
        }
        ctx.globalAlpha = p.alpha * p.life
        ctx.fillStyle = p.color
        ctx.font = `${p.size}px "JetBrains Mono", monospace`
        ctx.fillText(p.char, p.x, p.y)
      }
      ctx.globalAlpha = 1
      rafRef.current = requestAnimationFrame(tick)
    }

    rafRef.current = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(rafRef.current)
      window.removeEventListener('resize', resize)
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseleave', onLeave)
      mq.removeEventListener('change', syncMotion)
    }
  }, [])

  return (
    <div className="mouse-fx" aria-hidden="true">
      <div ref={glowRef} className="mouse-fx__glow" />
      <canvas ref={canvasRef} className="mouse-fx__canvas" />
    </div>
  )
}
