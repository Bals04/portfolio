import * as T from 'three'
import { addTracks } from '../utils/bia-tracks'
import { addShadow, makeDisplay, box, disc, finish, panel, part, plate } from './bia-parts'

const quarterTurn = Math.PI / 2
const sides = [-1, 1]

function polygon(...points: [number, number][]) {
    return new T.Shape(points.map(([x, y]) => new T.Vector2(x, y)))
}

function joint(parent: T.Group, x: number, y: number, z: number) {
    const group = new T.Group()
    group.position.set(x, y, z)
    parent.add(group)
    return group
}

export function makeMecha() {
    const body = new T.Group()
    const roll = addTracks(body)
    const rubber = finish(0x101013, .16, .55)
    const charcoal = finish(0x28282b, .38, .4)
    const armor = finish(0x555558, .55, .34)
    const trim = finish(0x8f8f94, .6, .32)
    const steel = finish(0xc1c1c4, .7, .24)
    const bolt = new T.CylinderGeometry(.038, .038, .026, 8).rotateX(quarterTurn)

    // A recessed black backing shows through the diagonal slots in each shield.
    function vents(parent: T.Group, side: number, x: number, y: number, z: number, w: number, h: number) {
        const shield = joint(parent, side * x, y, z)
        shield.rotation.y = side * quarterTurn
        const face = polygon([-w, -.07], [-w + .16, -h], [w - .13, -h], [w, -.07],
            [w - .16, h], [-w + .16, h])
        for (const offset of [-.21, .21]) {
            const slant = side * .125
            const slot = polygon([offset - slant - .08, -.18], [offset - slant + .08, -.18],
                [offset + slant + .08, .18], [offset + slant - .08, .18])
            face.holes.push(slot)
        }
        part(shield, plate(face, .055, .018), armor, 0, 0, 0)
        box(shield, rubber, w * 1.58, .46, .24, .04, 0, 0, -.154)
        for (const sign of sides) part(shield, bolt, trim, sign * (w - .15), -.07, .048)
    }

    // The vented breastplate sits just ahead of the two independent shoulder sockets.
    box(body, charcoal, 2.23, 1.64, 2.23, .34, 0, 1.04, -.12)
    box(body, rubber, 1.92, .96, 1.99, .21, 0, 1.82, -.02)
    const chest = polygon([-.87, .24], [-.59, .46], [.59, .46], [.87, .24],
        [.78, -.29], [.56, -.46], [-.56, -.46], [-.78, -.29])
    part(body, plate(chest, 1.95, .052), armor, 0, 1.83, -.04)
    const grille = polygon([-.56, .29], [.56, .29], [.52, -.24], [.43, -.32], [-.43, -.32], [-.52, -.24])
    part(body, plate(grille, .085, .033), armor, 0, 1.8, 1.016)
    const slot = plate(panel(.074, .29, .037), .012, .008)
    for (const offset of [-.21, 0, .21]) part(body, slot, rubber, offset, 1.79, 1.096)
    box(body, charcoal, 1.42, .87, .22, .11, 0, .83, .93)
    for (const side of sides) {
        box(body, trim, .18, .36, .25, .045, side * .61, 2.13, .965).rotation.z = -side * .93
        for (const y of [1.57, 2.04]) part(body, bolt, trim, side * .46, y, 1.1)
        box(body, armor, .29, .55, .18, .06, side * .69, 1.02, 1.016).rotation.z = -side * .32
        part(body, bolt, trim, side * .67, .89, 1.11)
    }
    box(body, armor, 1.56, 1.16, .21, .09, 0, 1.35, -1.19)
    for (let n = 0; n < 4; n++) box(body, rubber, 1.21, .092, .066, .026, 0, 1.06 + n * .19, -1.289)
    disc(body, rubber, .78, .22, 0, 2.37, 0)
    disc(body, trim, .69, .08, 0, 2.47, 0)

    const head = joint(body, 0, 2.47, 0)
    head.rotation.x = -.075
    box(head, charcoal, 2.27, 1.59, 1.83, .43, 0, .8, -.025)
    part(head, plate(panel(2.04, 1.33, .54), .22, .078), armor, 0, .757, .805)
    const lens = plate(panel(1.92, 1.18, .5), .175, .086)
    const screen = makeDisplay(lens, .52, .48, .145)
    part(head, lens, screen.material, 0, .768, .859)
    box(head, rubber, .32, .07, .053, .027, 0, .064, .951)

    // Swept helmet brow, diagonal cheek vents and central louvered intake.
    const helmet = polygon([-1.405, 1.14], [-1.354, 1.41], [-1.03, 1.69],
        [1.03, 1.69], [1.354, 1.41], [1.405, 1.14], [1.29, .94],
        [.97, 1.38], [-.97, 1.38], [-1.29, .94])
    part(head, plate(helmet, 2.02, .04), armor, 0, 0, -.022)
    box(head, rubber, .64, .075, 1.31, .035, 0, 1.728, -.08)
    for (let n = 0; n < 5; n++) {
        box(head, charcoal, .53, .044, .095, .018, 0, 1.777, -.6 + .24 * n).rotation.x = -.27
    }
    for (const side of sides) {
        box(head, armor, .087, .1, 1.43, .036, side * .33, 1.761, -.1)
        box(head, trim, .146, .05, 1.93, .02, side * 1.099, 1.687, -.025).rotation.z = -side * .65
        box(head, charcoal, .32, .57, 1.44, .12, side * 1.16, 1.04, -.1)
        vents(head, side, 1.49, 1.124, -.063, .89, .296)
    }
    box(head, charcoal, 1.94, .85, .25, .12, 0, .887, -.908)
    for (const side of sides) {
        box(head, armor, .78, .58, .08, .04, side * .439, .9, -1.036)
    }

    const pauldron = plate(polygon([-.44, -.096], [-.28, -.37], [.28, -.37], [.44, -.096],
        [.29, .43], [-.29, .43]), 1.99, .058)
    const digit = plate(polygon([-.072, .019], [.068, .034], [.218, -.263], [.209, -.356],
        [.004, -.618], [-.069, -.589], [.044, -.304], [-.088, -.113]), .143, .021).rotateX(-quarterTurn)

    // Each shaft hinges at its own socket. The wrist and both jaws inherit that motion.
    const arms = sides.map(side => {
        const mount = joint(body, side * 1.47, 2.166, -.154)
        part(mount, pauldron, armor, 0, 0, 0)
        box(mount, rubber, .32, .066, .446, .033, 0, .48, .37)
        vents(mount, side, .49, .045, 0, .856, .344)
        disc(mount, charcoal, .334, .154, 0, -.028, 1.052).rotation.x = quarterTurn
        disc(mount, rubber, .271, .11, 0, -.028, 1.121).rotation.x = quarterTurn
        disc(mount, charcoal, .26, .094, 0, 0, -1.079).rotation.x = quarterTurn
        disc(mount, rubber, .174, .086, 0, 0, -1.104).rotation.x = quarterTurn
        const arm = joint(mount, 0, -.028, 1.106)
        disc(arm, charcoal, .217, .68, 0, 0, .337).rotation.x = quarterTurn
        disc(arm, trim, .222, .405, 0, 0, .323).rotation.x = quarterTurn
        disc(arm, rubber, .231, .066, 0, 0, .545).rotation.x = quarterTurn
        const wrist = joint(arm, 0, 0, .752)
        box(wrist, charcoal, .427, .225, .261, .08, 0, 0, 0)
        disc(wrist, rubber, .136, .28, 0, 0, 0)
        disc(wrist, trim, .057, .294, 0, 0, 0)
        const jaws = sides.map(sign => {
            const jaw = joint(wrist, sign * .173, 0, .038)
            const finger = part(jaw, digit, steel, 0, 0, 0)
            finger.scale.x = sign
            disc(jaw, armor, .044, .198, 0, 0, .065)
            return { jaw, sign }
        })
        return { arm, wrist, jaws, side }
    })

    function update(time: number, motion: boolean, spin: number | null) {
        for (const { arm, wrist, jaws, side } of arms) {
            const phase = time * 1.44 + side * 1.3
            const reach = motion ? Math.sin(phase) : 0
            const flex = motion ? Math.sin(phase - .74) : 0
            const wave = motion && side < 0 && spin !== null
                ? Math.sin(Math.min(1, spin * 2.8) * Math.PI) ** 2 : 0
            arm.rotation.x = .525 + .083 * reach - .82 * wave
            arm.rotation.y = -.047 * side
            wrist.rotation.x = .38 + .098 * flex - .32 * wave
            wrist.rotation.z = side * .288 + .127 * flex + .47 * wave * Math.sin((spin ?? 0) * 35)
            const open = motion ? .122 * Math.max(0, Math.sin(phase * 1.7)) ** 4 + .192 * wave : 0
            for (const { jaw, sign } of jaws) jaw.rotation.y = sign * open
        }
    }
    update(0, false, null)
    addShadow(body)
    return { body, roll, head, screen, update }
}
