import * as T from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import type { BiaLook } from '../utils/bia-look'
import { makeClassic } from './bia-model'
import { makeArcade } from './bia-arcade'
import { makeAstro } from './bia-astro'
import { makeMecha } from './bia-mecha'

const models = { Classic: makeClassic, Arcade: makeArcade, Astro: makeAstro, Mecha: makeMecha }
type Model = ReturnType<typeof makeClassic> & {
    update?: (time: number, motion: boolean, spin: number | null) => void
}
const straightAhead = -.43
const { clamp, damp } = T.MathUtils

function loadModel(shell: BiaLook['shell'], color: string) {
    const model: Model = models[shell]()
    model.body.traverse(node => {
        if (node instanceof T.Mesh && !node.material.transparent) {
            node.castShadow = true
            node.receiveShadow = true
        }
    })
    model.screen.color.set(color)
    return { ...model, rest: model.head.rotation.clone() }
}

function disposeModel(body: T.Group) {
    body.removeFromParent()
    const resources = new Set<T.BufferGeometry | T.Material | T.Texture>()
    body.traverse(node => {
        if (!(node instanceof T.Mesh)) return
        if (node instanceof T.InstancedMesh) node.dispose()
        resources.add(node.geometry)
        for (const mat of Array.isArray(node.material) ? node.material : [node.material]) {
            resources.add(mat)
            if (mat.map) resources.add(mat.map)
        }
    })
    resources.forEach(resource => resource.dispose())
}

export function createDrive(canvas: HTMLCanvasElement, panel: HTMLElement, shell: BiaLook['shell'], color: string) {
    const host = canvas.parentElement!
    const showroom = host.classList.contains('preview')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' })
    renderer.setPixelRatio(clamp(window.devicePixelRatio, 1.5, 2))
    const scene = new T.Scene()
    const camera = new T.OrthographicCamera(-3, 3, 2.63, -2.63, .1, 60)
    camera.position.set(0, 4.15, 18)
    camera.lookAt(0, 2.25, 0)
    const generator = new T.PMREMGenerator(renderer)
    const studio = new RoomEnvironment()
    const lighting = generator.fromScene(studio, .04, .1, 100, { size: 128 })
    scene.environment = lighting.texture
    scene.environmentIntensity = .31
    studio.dispose()
    generator.dispose()
    const key = new T.DirectionalLight(0xfffafa, 2.65)
    key.position.set(-5, 7, 3.6)
    const rim = new T.DirectionalLight(0xe4ecff, 3.6)
    rim.position.set(4, 5, -4)
    let model = loadModel(shell, color)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = T.PCFShadowMap
    key.castShadow = true
    key.shadow.normalBias = .02
    key.shadow.bias = -.0004
    key.shadow.camera.far = 18
    scene.add(model.body, key, rim)

    let active = false, frame = 0, previous = 0, time = 0
    let yaw = straightAhead, heading = yaw, travel = 0, pending = 0
    let limitX = .24, x = 0, z = 0, glanceX = 0, glanceY = 0
    let idleSince = 0
    let drag: { id: number, x: number, y: number, moved: boolean } | undefined
    let spin: { start: number, from: number } | undefined
    const keys = new Set<string>()
    const events = new AbortController()
    const { signal } = events

    function request() {
        if (active && !frame) frame = requestAnimationFrame(draw)
    }
    function resize() {
        const size = host.clientHeight
        if (!size) return
        const width = showroom ? Math.round(size * 1.12) : host.parentElement!.clientWidth
        renderer.setSize(width, size, false)
        canvas.style.width = width + 'px'
        camera.right = 2.63 * width / size
        camera.left = -camera.right
        camera.updateProjectionMatrix()
        limitX = Math.max(0, camera.right - (shell === 'Mecha' ? 2.82 : 2.57))
        x = clamp(x, -limitX, limitX)
        request()
    }
    const size = new ResizeObserver(resize)
    size.observe(host.parentElement!)
    size.observe(host)

    function interrupt() {
        spin = undefined
        idleSince = time
        request()
    }
    function turnAround() {
        interrupt()
        if (reduced.matches) heading += Math.PI / 2
        else spin = { start: time, from: yaw }
    }
    canvas.addEventListener('pointerdown', event => {
        if (!event.isPrimary || event.button !== 0) return
        interrupt()
        heading = yaw
        canvas.setPointerCapture(event.pointerId)
        drag = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false }
    }, { signal })
    canvas.addEventListener('pointermove', event => {
        if (!drag || drag.id !== event.pointerId) return
        const dx = event.clientX - drag.x, dy = event.clientY - drag.y
        if (!drag.moved && Math.hypot(dx, dy) < 4) return
        drag.moved = true
        drag.x = event.clientX
        drag.y = event.clientY
        heading += dx * 5 / host.clientHeight
        pending -= dy * 4.8 / host.clientHeight
        interrupt()
    }, { signal })
    canvas.addEventListener('pointerup', event => {
        if (event.pointerId === drag?.id && !drag.moved) turnAround()
        drag = undefined
    }, { signal })
    canvas.addEventListener('lostpointercapture', () => { drag = undefined }, { signal })
    panel.addEventListener('pointermove', event => {
        if (!active || reduced.matches || drag || event.pointerType !== 'mouse') return
        const rect = host.getBoundingClientRect()
        glanceX = clamp((event.clientX - rect.left - rect.width * .5) / rect.width, -1, 1)
        glanceY = clamp((event.clientY - rect.top - rect.height * .34) / rect.height, -1, 1)
    }, { signal })
    panel.addEventListener('pointerleave', () => { glanceX = glanceY = 0 }, { signal })
    canvas.addEventListener('keydown', event => {
        if (!['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown', 'Enter', ' ', 'Home'].includes(event.key)) return
        event.preventDefault()
        if (event.repeat) return
        interrupt()
        if (event.key === 'Enter' || event.key === ' ') return turnAround()
        if (event.key === 'Home') {
            x = z = pending = 0
            heading = straightAhead
        } else if (reduced.matches) {
            if (event.key === 'ArrowLeft') heading -= .3
            if (event.key === 'ArrowRight') heading += .3
            if (event.key === 'ArrowUp') pending += .3
            if (event.key === 'ArrowDown') pending -= .3
        } else keys.add(event.key)
    }, { signal })
    canvas.addEventListener('keyup', event => { keys.delete(event.key) }, { signal })
    canvas.addEventListener('blur', () => keys.clear(), { signal })
    reduced.addEventListener('change', () => {
        spin = undefined
        glanceX = glanceY = 0
        heading = yaw
        request()
    }, { signal })

    function draw(now: number) {
        const { body, roll, head, screen, rest } = model
        frame = 0
        const dt = previous ? Math.min(.06, (now - previous) / 1000) : 0
        previous = now
        time += dt
        const motion = !reduced.matches
        if (keys.size) {
            heading += (Number(keys.has('ArrowRight')) - Number(keys.has('ArrowLeft'))) * 2.8 * dt
            pending += (Number(keys.has('ArrowUp')) - Number(keys.has('ArrowDown'))) * 2.4 * dt
            idleSince = time
        }
        const old = yaw
        const idle = motion && !drag && !spin && !keys.size ? time - idleSince : 0
        let progress = null
        if (spin) {
            progress = Math.min(1, (time - spin.start) / 2.2)
            yaw = spin.from + Math.PI * (1 - Math.cos(progress * Math.PI))
            heading = yaw
            if (progress === 1) interrupt()
        } else {
            // A slow look to the side exposes the drive train at idle.
            const scan = Math.pow(Math.sin(idle * .44), 4)
            yaw = motion ? damp(yaw, heading - scan * .37, 16, dt) : heading
        }
        const distance = motion ? pending * (1 - Math.exp(-18 * dt)) : pending
        pending -= distance
        const dx = distance * Math.sin(yaw), dz = distance * Math.cos(yaw)
        // Stop at the edge of the preview rather than slipping through it.
        const xRoom = Math.abs(dx) > 1e-6 ? (Math.sign(dx) * limitX - x) / dx : 1
        const zRoom = Math.abs(dz) > 1e-6 ? (Math.sign(dz) * 1.05 - z) / dz : 1
        const fraction = clamp(Math.min(1, xRoom, zRoom), 0, 1)
        x += dx * fraction
        z += dz * fraction
        travel += distance * fraction
        body.position.set(x, 0, z)
        body.rotation.y = yaw
        if (old !== yaw || distance) roll(travel, yaw - straightAhead)
        const blink = Math.max(0, 1 - Math.abs((time + 1.7) % 4.3 - 2.5) / .11)
        const tilt = motion ? Math.sin(time * 1.4) : 0
        head.rotation.set(rest.x + .08 * glanceY + .025 * tilt, rest.y + glanceX * .095, rest.z + tilt * .045)
        screen.open.value = motion ? 1 - blink * .92 : 1
        screen.gaze.set(glanceX * .1 + .035 * tilt, -glanceY * .1)
        model.update?.(time, motion, progress)
        renderer.render(scene, camera)
        if (!canvas.hasAttribute('data-ready')) canvas.dataset.ready = ''
        if (motion) request()
    }

    return {
        // Keep the same WebGL context and studio lighting while browsing shells.
        setShell(value: BiaLook['shell']) {
            shell = value
            disposeModel(model.body)
            model = loadModel(value, color)
            scene.add(model.body)
            yaw = heading = straightAhead
            travel = pending = x = z = glanceX = glanceY = 0
            resize()
            interrupt()
        },
        setColor(value: string) {
            color = value
            model.screen.color.set(value)
            request()
        },
        setActive(value: boolean) {
            if (value === active) return
            active = value
            if (value) {
                previous = 0
                resize()
            } else {
                keys.clear()
                drag = undefined
                cancelAnimationFrame(frame)
                frame = 0
            }
        },
        dispose() {
            events.abort()
            size.disconnect()
            cancelAnimationFrame(frame)
            disposeModel(model.body)
            lighting.dispose()
            key.shadow.dispose()
            renderer.dispose()
            renderer.forceContextLoss()
        },
    }
}
