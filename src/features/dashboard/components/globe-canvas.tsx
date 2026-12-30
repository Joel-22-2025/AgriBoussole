import { geoContains, geoDistance, geoInterpolate, geoOrthographic, geoPath, type GeoPermissibleObjects } from 'd3-geo'
import type { Feature, FeatureCollection, Geometry, MultiLineString } from 'geojson'
import { useEffect, useRef, type KeyboardEvent, type PointerEvent } from 'react'
import { feature, mesh } from 'topojson-client'
import type { GeometryCollection, Topology } from 'topojson-specification'
import world from 'world-atlas/countries-110m.json'

import type { Pays } from '@/lib/api/types'

/** Code ISO 3166 numérique utilisé par world-atlas. */
const ISO_NUMERIC: Record<Pays, string> = { BJ: '204', SN: '686', CI: '384' }

/** Capitales économiques : points d'ancrage des arcs (longitude, latitude). */
const HUBS: Record<Pays, [number, number]> = {
  BJ: [2.42, 6.37],
  SN: [-17.45, 14.69],
  CI: [-4.01, 5.36],
}

/** Centre de vue lorsqu'un pays est sélectionné. */
const FOCUS: Record<Pays, [number, number]> = {
  BJ: [2.3, 9.3],
  SN: [-14.5, 14.4],
  CI: [-5.5, 7.6],
}

const DEFAULT_CENTER: [number, number] = [-4, 9]
const ARC_ORIGIN: Pays = 'BJ'
const AUTO_SPEED = 0.005 // degrés par milliseconde
const MAX_TILT = 60

const topology = world as unknown as Topology<{ countries: GeometryCollection }>
const COUNTRIES = feature(topology, topology.objects.countries) as FeatureCollection<Geometry, { name: string }>
const BORDERS = mesh(topology, topology.objects.countries, (a, b) => a !== b) as MultiLineString

interface Palette {
  oceanLight: string
  oceanDark: string
  land: string
  border: string
  highlight: string
  highlightBorder: string
  arc: string
  halo: string
  pin: string
}

function readPalette(element: Element): Palette {
  const style = getComputedStyle(element)
  const token = (name: string) => style.getPropertyValue(name).trim()
  return {
    oceanLight: token('--globe-ocean-light'),
    oceanDark: token('--globe-ocean-dark'),
    land: token('--globe-land'),
    border: token('--globe-border'),
    highlight: token('--globe-highlight'),
    highlightBorder: token('--globe-highlight-border'),
    arc: token('--globe-arc'),
    halo: token('--globe-halo'),
    pin: token('--globe-pin'),
  }
}

export interface GlobeCanvasProps {
  countries: Pays[]
  focus: Pays | null
  onSelect?: (pays: Pays) => void
  label: string
}

export default function GlobeCanvas({ countries, focus, onSelect, label }: GlobeCanvasProps) {
  const wrapperRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  // État d'animation conservé hors React : aucune re-création de la boucle à chaque image.
  const state = useRef({
    rotation: [-DEFAULT_CENTER[0], -DEFAULT_CENTER[1]] as [number, number],
    target: null as [number, number] | null,
    dragging: false,
    hovering: false,
    last: { x: 0, y: 0 },
    moved: 0,
    visible: true,
  })
  const propsRef = useRef({ countries, onSelect })
  // La rotation automatique s'arrête tant qu'un pays est sélectionné.
  const focusRef = useRef(focus)
  useEffect(() => {
    propsRef.current = { countries, onSelect }
    focusRef.current = focus
  }, [countries, onSelect, focus])

  // Orientation demandée par la sélection d'un pays.
  useEffect(() => {
    const center = focus ? FOCUS[focus] : DEFAULT_CENTER
    state.current.target = [-center[0], -center[1]]
  }, [focus])

  useEffect(() => {
    const canvas = canvasRef.current
    const wrapper = wrapperRef.current
    if (!canvas || !wrapper) return
    const context = canvas.getContext('2d')
    if (!context) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let palette = readPalette(wrapper)
    let size = 0
    let frame = 0
    let previous = performance.now()

    const projection = geoOrthographic().precision(0.4).clipAngle(90)
    const path = geoPath(projection, context)

    const resize = () => {
      const width = wrapper.clientWidth
      if (!width) return
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      size = width
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(width * ratio)
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      palette = readPalette(wrapper)
    }

    const draw = (time: number) => {
      if (!size) return
      const { countries: selected } = propsRef.current
      const center = size / 2
      const radius = size * 0.43
      projection.translate([center, center]).scale(radius).rotate([...state.current.rotation, 0])

      context.clearRect(0, 0, size, size)

      // Halo lumineux autour de la sphère.
      const halo = context.createRadialGradient(center, center, radius * 0.96, center, center, radius * 1.16)
      halo.addColorStop(0, palette.halo)
      halo.addColorStop(1, 'transparent')
      context.fillStyle = halo
      context.beginPath()
      context.arc(center, center, radius * 1.16, 0, Math.PI * 2)
      context.fill()

      // Océan, éclairé depuis le haut à gauche.
      const ocean = context.createRadialGradient(
        center - radius * 0.4,
        center - radius * 0.45,
        radius * 0.1,
        center,
        center,
        radius,
      )
      ocean.addColorStop(0, palette.oceanLight)
      ocean.addColorStop(1, palette.oceanDark)
      context.beginPath()
      path({ type: 'Sphere' })
      context.fillStyle = ocean
      context.fill()

      // Terres, puis frontières.
      context.beginPath()
      path(COUNTRIES)
      context.fillStyle = palette.land
      context.fill()
      context.beginPath()
      path(BORDERS)
      context.strokeStyle = palette.border
      context.lineWidth = 0.7
      context.stroke()

      // Pays couverts.
      for (const pays of selected) {
        const shape = COUNTRIES.features.find((item) => String(item.id) === ISO_NUMERIC[pays])
        if (!shape) continue
        context.beginPath()
        path(shape)
        context.fillStyle = palette.highlight
        context.fill()
        context.strokeStyle = palette.highlightBorder
        context.lineWidth = 0.9
        context.stroke()
      }

      // Arcs entre les capitales économiques.
      const viewCenter: [number, number] = [-state.current.rotation[0], -state.current.rotation[1]]
      const origin = HUBS[ARC_ORIGIN]
      context.strokeStyle = palette.arc
      context.lineWidth = 1.2
      context.globalAlpha = 0.85
      for (const pays of selected) {
        if (pays === ARC_ORIGIN) continue
        const interpolate = geoInterpolate(origin, HUBS[pays])
        const points = Array.from({ length: 24 }, (_, index) => interpolate(index / 23))
        context.beginPath()
        path({ type: 'LineString', coordinates: points } as GeoPermissibleObjects)
        context.stroke()
      }
      context.globalAlpha = 1

      // Repères pulsants sur les capitales visibles.
      const pulse = reducedMotion.matches ? 0 : (time % 2000) / 2000
      for (const pays of selected) {
        const hub = HUBS[pays]
        if (geoDistance(hub, viewCenter) > Math.PI / 2 - 0.05) continue
        const point = projection(hub)
        if (!point) continue
        if (pulse) {
          context.beginPath()
          context.arc(point[0], point[1], 3 + pulse * 9, 0, Math.PI * 2)
          context.strokeStyle = palette.pin
          context.globalAlpha = 1 - pulse
          context.lineWidth = 1.5
          context.stroke()
          context.globalAlpha = 1
        }
        context.beginPath()
        context.arc(point[0], point[1], 3, 0, Math.PI * 2)
        context.fillStyle = palette.pin
        context.fill()
      }

      // Ombrage : reflet en haut à gauche, assombrissement du limbe.
      const shade = context.createRadialGradient(
        center - radius * 0.45,
        center - radius * 0.5,
        0,
        center,
        center,
        radius,
      )
      shade.addColorStop(0, 'rgba(255, 255, 255, 0.16)')
      shade.addColorStop(0.55, 'rgba(255, 255, 255, 0)')
      shade.addColorStop(1, 'rgba(0, 0, 0, 0.28)')
      context.beginPath()
      path({ type: 'Sphere' })
      context.fillStyle = shade
      context.fill()
    }

    const tick = (time: number) => {
      const delta = Math.min(time - previous, 64)
      previous = time
      const current = state.current
      if (current.visible) {
        if (current.target && !current.dragging) {
          // Rapprochement amorti vers l'orientation demandée.
          const [lambda, phi] = current.rotation
          let deltaLambda = ((current.target[0] - lambda + 540) % 360) - 180
          const deltaPhi = current.target[1] - phi
          const easing = reducedMotion.matches ? 1 : Math.min(1, delta * 0.006)
          deltaLambda *= easing
          current.rotation = [lambda + deltaLambda, phi + deltaPhi * easing]
          if (Math.abs(deltaLambda) < 0.05 && Math.abs(deltaPhi * easing) < 0.05) {
            current.rotation = [...current.target]
            current.target = null
          }
        } else if (!current.dragging && !current.hovering && !reducedMotion.matches && !focusRef.current) {
          current.rotation = [current.rotation[0] + delta * AUTO_SPEED, current.rotation[1]]
        }
        draw(time)
      }
      frame = requestAnimationFrame(tick)
    }

    resize()
    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(wrapper)
    const visibility = new IntersectionObserver(([entry]) => {
      state.current.visible = entry.isIntersecting
    })
    visibility.observe(wrapper)
    frame = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(frame)
      resizeObserver.disconnect()
      visibility.disconnect()
    }
  }, [])

  const rotateBy = (deltaLambda: number, deltaPhi: number) => {
    const current = state.current
    current.target = null
    current.rotation = [
      current.rotation[0] + deltaLambda,
      Math.max(-MAX_TILT, Math.min(MAX_TILT, current.rotation[1] + deltaPhi)),
    ]
  }

  const onPointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    state.current.dragging = true
    state.current.last = { x: event.clientX, y: event.clientY }
    state.current.moved = 0
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  const onPointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    const current = state.current
    if (!current.dragging) return
    const dx = event.clientX - current.last.x
    const dy = event.clientY - current.last.y
    current.last = { x: event.clientX, y: event.clientY }
    current.moved += Math.abs(dx) + Math.abs(dy)
    rotateBy(dx * 0.35, -dy * 0.35)
  }

  const onPointerUp = (event: PointerEvent<HTMLCanvasElement>) => {
    const current = state.current
    current.dragging = false
    // Un clic sans glisser sur un pays couvert le sélectionne.
    if (current.moved < 4 && propsRef.current.onSelect) {
      const canvas = event.currentTarget
      const rect = canvas.getBoundingClientRect()
      const size = rect.width
      const projection = geoOrthographic()
        .translate([size / 2, size / 2])
        .scale(size * 0.43)
        .rotate([...current.rotation, 0])
      const point = projection.invert?.([event.clientX - rect.left, event.clientY - rect.top])
      if (point) {
        for (const pays of propsRef.current.countries) {
          const shape = COUNTRIES.features.find((item) => String(item.id) === ISO_NUMERIC[pays]) as
            | Feature<Geometry>
            | undefined
          if (shape && geoContains(shape, point)) {
            propsRef.current.onSelect(pays)
            break
          }
        }
      }
    }
  }

  const onKeyDown = (event: KeyboardEvent<HTMLCanvasElement>) => {
    const steps: Record<string, [number, number]> = {
      ArrowLeft: [-12, 0],
      ArrowRight: [12, 0],
      ArrowUp: [0, 10],
      ArrowDown: [0, -10],
    }
    const step = steps[event.key]
    if (!step) return
    event.preventDefault()
    rotateBy(...step)
  }

  return (
    <div
      ref={wrapperRef}
      className="globe-tokens relative mx-auto aspect-square w-full max-w-[460px]"
      onPointerEnter={() => (state.current.hovering = true)}
      onPointerLeave={() => (state.current.hovering = false)}
    >
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={label}
        tabIndex={0}
        className="absolute inset-0 size-full cursor-grab touch-pan-y rounded-full outline-offset-4 active:cursor-grabbing"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (state.current.dragging = false)}
        onKeyDown={onKeyDown}
      />
    </div>
  )
}
