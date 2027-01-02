import * as T from 'three'
import { addTracks, rounded } from '../utils/bia-tracks'
import { addShadow, makeDisplay, box, disc, finish, panel, part, plate } from './bia-parts'

// The cabinet, aluminum edging and side panels all follow the same profile.
// Draw it in Z/Y so the control deck and the marquee have real overhangs.
function cabinet() {
    const outline = new T.Shape()
    outline.moveTo(-1.02, .04)
    outline.quadraticCurveTo(-1.14, .04, -1.14, .16)
    outline.lineTo(-1.14, 1.98)
    outline.quadraticCurveTo(-1.14, 2.05, -1.07, 2.12)
    outline.lineTo(-.32, 2.86)
    outline.quadraticCurveTo(-.25, 2.93, -.17, 2.93)
    outline.lineTo(.15, 2.93)
    outline.quadraticCurveTo(.23, 2.93, .29, 2.85)
    outline.lineTo(.7, 2.29)
    outline.quadraticCurveTo(.76, 2.21, .66, 2.17)
    outline.lineTo(.39, 2.06)
    outline.quadraticCurveTo(.29, 2.02, .32, 1.92)
    outline.lineTo(.65, .78)
    outline.quadraticCurveTo(.68, .68, .78, .64)
    outline.lineTo(1.38, .42)
    outline.quadraticCurveTo(1.48, .38, 1.46, .28)
    outline.lineTo(1.43, .14)
    outline.quadraticCurveTo(1.41, .04, 1.31, .04)
    outline.closePath()
    return outline
}

export function makeArcade() {
    const body = new T.Group()
    // Arcade's low undercarriage has smaller wheels and shorter belts.
    const roll = addTracks(body, .72)
    addShadow(body, .72)
    const graphite = finish(0x343437, .29, .46)
    const recess = finish(0x101012, .16, .54)
    const alloy = finish(0xb8b7b7, .64, .32)
    const chrome = finish(0x909093, .81, .21)
    const black = finish(0x0d0d0e, .4, .19)

    box(body, graphite, 1.63, 1.16, 1.78, .34, 0, .85, -.06)
    disc(body, chrome, .36, 2.09, 0, .64, .24).rotation.z = Math.PI / 2
    disc(body, recess, .79, .16, 0, 1.39, 0)
    const head = new T.Group()
    head.position.y = 1.39
    body.add(head)
    const profile = cabinet()
    part(head, plate(profile, 2.56, .026).rotateY(-Math.PI / 2), graphite, 0, 0, 0)
    const trim = plate(profile, .1, .091).rotateY(-Math.PI / 2).scale(.56, 1, 1)
    const cover = plate(profile, .018, .014).rotateY(-Math.PI / 2)
    const screw = new T.CylinderGeometry(.049, .049, .026, 16)
    const socket = new T.CylinderGeometry(.023, .023, .032, 6)
    for (const side of [-1, 1]) {
        part(head, trim, alloy, side * 1.354, 0, 0)
        part(head, cover, graphite, side * 1.431, 0, 0)
        for (const [y, z] of [[.21, 1.25], [.21, -.98], [1.96, -.98], [2.8, .11]]) {
            part(head, screw, chrome, side * 1.46, y, z).rotation.z = Math.PI / 2
            part(head, socket, recess, side * 1.46, y, z).rotation.z = Math.PI / 2
        }
        part(head, screw, chrome, side * 1.14, .202, 1.47).rotation.x = Math.PI / 2
        part(head, socket, recess, side * 1.14, .202, 1.47).rotation.x = Math.PI / 2
    }

    // Shallow convex CRT set into a black rubber surround.
    const display = new T.Group()
    display.position.set(0, 1.35, .51)
    display.rotation.x = -Math.atan(.33 / 1.14)
    head.add(display)
    part(display, plate(panel(2.09, 1.21, .38), .041, .045), recess, 0, 0, 0)
    const lens = rounded(2.065, 1.22, .84, .42, 6).scale(1, 1, .24)
    const screen = makeDisplay(lens, .53, .483, .15)
    part(display, lens, screen.material, 0, 0, .033)

    const marquee = new T.Group()
    marquee.position.set(0, 2.565, .532)
    marquee.rotation.x = -Math.atan(.41 / .56)
    head.add(marquee)
    for (const y of [-.195, 0, .195]) {
        box(marquee, recess, 2.14, .133, .05, .025, 0, y, 0)
        box(marquee, alloy, 2.105, .099, .081, .04, 0, y, .013)
    }

    // Build the joystick and both buttons on the slope of the control deck.
    const deck = new T.Group()
    deck.position.set(0, .55, 1.078)
    deck.rotation.x = Math.atan(.22 / .6)
    head.add(deck)
    box(deck, alloy, 2.58, .073, .102, .035, 0, -.006, .377)
    disc(deck, recess, .268, .03, -.646, .014, 0)
    disc(deck, chrome, .25, .043, -.646, .039, 0)
    disc(deck, black, .137, .045, -.646, .049, 0)
    disc(deck, alloy, .069, .37, -.646, .227, 0)
    part(deck, new T.SphereGeometry(.193, 24, 16), black, -.646, .44, 0)
    for (const x of [.21, .745]) {
        disc(deck, recess, .219, .055, x, .024, 0)
        disc(deck, chrome, .204, .036, x, .061, 0)
        disc(deck, alloy, .181, .067, x, .095, 0)
    }

    // Access door and cooling slots on the rear of the cabinet.
    box(head, recess, 2.13, 1.56, .074, .037, 0, 1.04, -1.15)
    box(head, graphite, 2.07, 1.51, .065, .032, 0, 1.04, -1.173)
    for (let i = 0; i < 5; i++) box(head, recess, 1.51, .078, .055, .025, 0, .967 + i * .14, -1.203)
    return { body, roll, head, screen }
}
