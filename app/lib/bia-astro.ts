import * as T from 'three'
import { addTracks } from '../utils/bia-tracks'
import { addShadow, makeDisplay, box, disc, finish, part, plate } from './bia-parts'

// The pressure shell, face seal and visor share a common axis. Each point
// describes the radius of the part at a given distance along that axis.
function turned(profile: [number, number][]) {
    return new T.LatheGeometry(profile.map(([r, z]) => new T.Vector2(r, z)), 64)
        .rotateX(Math.PI / 2)
}

// Sweep the outer lip up over the tread, leaving the front of each belt
// exposed while keeping the inner edge flush against the front fairing.
function wheelGuard(side: number) {
    const guard = new T.Shape()
    guard.moveTo(.24, 1.45)
    guard.absarc(.24, .69, .76, Math.PI / 2, 0, true)
    guard.lineTo(1.08, .69)
    guard.absarc(.24, .69, .84, 0, Math.PI / 2, false)
    guard.lineTo(-.43, 1.53)
    guard.absarc(-.43, .69, .84, Math.PI / 2, Math.PI, false)
    guard.lineTo(-1.19, .69)
    guard.absarc(-.43, .69, .76, Math.PI, Math.PI / 2, true)
    guard.closePath()
    const fender = new T.ExtrudeGeometry(guard, {
        depth: .67, steps: 12, bevelThickness: .036, bevelSize: .036, bevelSegments: 3, curveSegments: 9,
    }).translate(0, 0, -.335).rotateY(-Math.PI / 2)
    const points = fender.getAttribute('position')
    for (let i = 0; i < points.count; i++) {
        const x = side * points.getX(i)
        const y = points.getY(i) - .69, z = points.getZ(i) - .24
        if (z <= 0) continue
        const radius = Math.hypot(y, z)
        const angle = Math.atan2(y, z)
        const sweep = (x + .37) * 1.47
        const theta = angle + sweep * (1 - 2 * angle / Math.PI)
        points.setXYZ(i, side * x, .69 + radius * Math.sin(theta), .24 + radius * Math.cos(theta))
    }
    fender.computeVertexNormals()
    return fender
}

export function makeAstro() {
    const body = new T.Group()
    const graphite = finish(0x434448, .4, .42)
    const rubber = finish(0x151618, .17, .51)
    const inset = finish(0x08090a, .12, .44)
    const metal = finish(0xb4b4b6, .66, .31)
    const steel = finish(0x78797e, .61, .39)
    const roll = addTracks(body, .78)
    addShadow(body, .78)

    // Rounded chest, two recessed cooling slots and wraparound wheel guards.
    box(body, graphite, 2.18, 1.66, 2.59, .65, 0, .99, 0)
    for (const y of [.81, 1.03]) box(body, inset, .4, .105, .11, .05, 0, y, 1.261)
    const cheek = new T.Shape()
    cheek.moveTo(1.084, .69)
    cheek.absarc(.24, .69, .844, 0, 1.23, false)
    cheek.absarc(.24, .69, .877, 1.23, 0, true)
    cheek.closePath()
    const trim = plate(cheek, .287, .042).rotateY(-Math.PI / 2)
    const vertices = trim.getAttribute('position')
    for (let i = 0; i < vertices.count; i++) {
        const taper = T.MathUtils.smoothstep(vertices.getY(i), .64, 1.42)
        vertices.setX(i, vertices.getX(i) * (.55 + .45 * taper))
    }
    trim.computeVertexNormals()

    for (const side of [-1, 1]) {
        part(body, wheelGuard(side), graphite, side * 1.15, 0, 0)
        part(body, trim, metal, side * .97, 0, 0)
        for (const angle of [.12, 1.12]) {
            const bolt = disc(body, graphite, .03, .02, side * .97,
                .69 + .922 * Math.sin(angle), .24 + .922 * Math.cos(angle))
            bolt.rotation.x = Math.PI / 2 - angle
        }
        // Twin life-support bottles mounted behind the shoulders.
        const tank = side * 1.04
        box(body, rubber, .39, .655, .53, .112, side * .913, 1.572, -1.08)
        part(body, new T.CapsuleGeometry(.291, .86, 8, 28), steel, tank, 1.54, -1.37)
        for (const y of [1.27, 1.76]) {
            disc(body, rubber, .297, .165, tank, y, -1.37)
            disc(body, metal, .31, .124, tank, y, -1.37)
        }
        disc(body, rubber, .117, .12, tank, 2.21, -1.37)
        disc(body, metal, .095, .075, tank, 2.27, -1.37)
    }

    // Flexible bellows below the helmet and two metal collar catches.
    disc(body, inset, .993, .31, 0, 1.81, 0)
    for (const y of [1.72, 1.815, 1.91]) {
        part(body, new T.TorusGeometry(.992, .064, 10, 56), rubber, 0, y, 0).rotation.x = Math.PI / 2
    }
    for (const side of [-1, 1]) {
        const latch = new T.Group()
        latch.rotation.y = side * .68
        body.add(latch)
        box(latch, metal, .316, .283, .169, .042, 0, 1.82, 1.017)
        box(latch, inset, .15, .159, .062, .027, side * .086, 1.82, 1.093)
        box(latch, steel, .157, .11, .08, .027, side * .115, 1.82, 1.104)
    }

    const head = new T.Group()
    head.position.y = 3.11
    head.rotation.set(-.07, .07, 0)
    body.add(head)
    const helmet = new T.Group()
    helmet.scale.x = 1.114
    head.add(helmet)
    const dome: [number, number][] = []
    for (let i = 0; i <= 32; i++) {
        const theta = i * 2.066 / 32
        dome.push([1.29 * Math.sin(theta), -1.29 * Math.cos(theta)])
    }
    part(helmet, turned(dome), graphite, 0, 0, 0)
    part(helmet, turned([[1.14, .59], [1.13, .659], [1.109, .703], [1, .704]]), rubber, 0, 0, 0)
    part(helmet, turned([
        [1.107, .668], [1.111, .706], [1.101, .747], [1.069, .782],
        [1.004, .82], [.978, .823], [.951, .8], [.936, .776], [.935, .726],
    ]), metal, 0, 0, 0)
    part(helmet, turned([[.95, .716], [.941, .79], [.92, .813], [.881, .805]]), inset, 0, 0, 0)
    const lens = turned([
        [.917, .766], [.908, .847], [.874, .917], [.812, .985],
        [.708, 1.043], [.56, 1.083], [.36, 1.108], [0, 1.12],
    ])
    const screen = makeDisplay(lens, .49, .5, .144, -.038)
    part(helmet, lens, screen.material, 0, 0, 0)

    for (let i = 0; i < 6; i++) {
        const angle = i * Math.PI / 3
        const bolt = disc(helmet, graphite, .031, .024, 1.037 * Math.sin(angle), 1.037 * Math.cos(angle), .804)
        bolt.rotation.x = Math.PI / 2
    }

    // Concentric audio cups, separated from the helmet by a black rubber seal.
    const bevel = turned([
        [.471, 1.445], [.493, 1.493], [.493, 1.548], [.471, 1.591],
        [.433, 1.614], [.391, 1.614], [.364, 1.581],
    ])
    for (const side of [-1, 1]) {
        disc(head, rubber, .532, .23, side * 1.368, -.054, -.026).rotation.z = Math.PI / 2
        part(head, bevel, metal, 0, -.054, -.026).rotation.y = side * Math.PI / 2
        disc(head, inset, .385, .09, side * 1.557, -.054, -.026).rotation.z = Math.PI / 2
        disc(head, steel, .353, .099, side * 1.569, -.054, -.026).rotation.z = Math.PI / 2
    }
    // Slots along the crown and a service hatch on the back.
    for (const angle of [-.48, 0, .48]) {
        const vent = new T.Group()
        vent.rotation.z = angle
        helmet.add(vent)
        box(vent, steel, .372, .084, .232, .042, 0, 1.226, .273).rotation.x = .215
        box(vent, inset, .323, .072, .172, .036, 0, 1.24, .273).rotation.x = .215
    }
    box(head, rubber, .972, .765, .294, .14, 0, -.07, -1.166)
    box(head, graphite, .882, .679, .211, .103, 0, -.07, -1.224)
    for (const y of [-.205, -.07, .065]) box(head, inset, .545, .064, .067, .03, 0, y, -1.311)
    return { body, roll, head, screen }
}
