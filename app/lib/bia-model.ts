import * as T from 'three'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { addTracks } from '../utils/bia-tracks'
import { addShadow, makeDisplay, box, disc, finish, part, plate } from './bia-parts'

// Sections share the same outline from the round back through the bezel
// to the domed glass. The narrowing below the display forms the chin.
type Section = [depth: number, halfWidth: number, halfHeight: number, center: number]
function contour(sections: Section[]) {
    const vertices: number[] = [], indices: number[] = []
    const count = 80
    for (const [i, [z, w, h, center]] of sections.entries()) {
        for (let j = 0; j < count; j++) {
            const a = j * Math.PI * 2 / count
            const u = Math.cos(a), v = Math.sin(a)
            const y = Math.sign(v) * Math.pow(Math.abs(v), v > 0 ? .78 : .58)
            const x = Math.sign(u) * Math.pow(Math.abs(u), .65)
            vertices.push(w * x * (1 + .018 * y), center + h * y, z)
            if (!i) continue
            const k = i * count + j, next = i * count + (j + 1) % count
            indices.push(k - count, next - count, k, k, next - count, next)
        }
    }
    const geometry = new T.BufferGeometry()
    geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
    geometry.setIndex(indices)
    geometry.computeVertexNormals()
    return geometry
}

// Coordinates are in chassis space. +Z is forward and Y = 0 is the floor.
export function makeClassic() {
    const body = new T.Group()
    const roll = addTracks(body)
    const graphite = finish(0x414144, .46, .34)
    const satin = finish(0x636468, .45, .34)
    const dark = finish(0x111215, .24, .45)
    const chrome = finish(0x92959a, .84, .22)
    const glass = finish(0x040508, .14, .18)
    glass.envMapIntensity = .26

    // Low drive housing and a vented rear cover, visible during a turn.
    box(body, dark, 2.27, 1.76, 2.6, .48, 0, 1.09, -.07)
    box(body, graphite, 2.23, .84, 2.37, .37, 0, 1.57, -.04)
    box(body, glass, 2.12, .69, .72, .225, 0, 1.206, .905)
    box(body, graphite, 1.71, .236, .325, .116, 0, .873, 1.121)
    box(body, dark, 1.32, .21, .65, .09, 0, 1.894, .65)
    box(body, graphite, 1.96, 1.2, .2, .1, 0, .98, -1.3)
    for (let n = 0; n < 4; n++) box(body, dark, 1.38, .075, .05, .02, 0, .81 + n * .16, -1.396)
    disc(body, dark, .86, .22, 0, 1.98, 0)
    disc(body, chrome, .76, .06, 0, 2.08, 0)

    // Classic's original continuous U-shaped front guard with radiused edges.
    const guard = new T.Shape()
    guard.moveTo(-1.33, 1.77)
    guard.lineTo(-1.33, .96)
    guard.quadraticCurveTo(-1.33, .28, -.65, .28)
    guard.lineTo(.65, .28)
    guard.quadraticCurveTo(1.33, .28, 1.33, .96)
    guard.lineTo(1.33, 1.77)
    guard.lineTo(1.03, 1.77)
    guard.lineTo(1.03, 1.07)
    guard.quadraticCurveTo(1.03, .60, .56, .60)
    guard.lineTo(-.56, .60)
    guard.quadraticCurveTo(-1.03, .60, -1.03, 1.07)
    guard.lineTo(-1.03, 1.77)
    guard.closePath()
    const bumper = mergeVertices(plate(guard, .23, .123).deleteAttribute('normal').deleteAttribute('uv'))
    bumper.computeVertexNormals()
    part(body, bumper, graphite, 0, 0, 1.45).scale.x = 1.065
    for (const sign of [-1, 1]) {
        box(body, dark, .425, .13, .34, .055, sign * 1.257, 1.88, 1.45)
        const rail = new T.CatmullRomCurve3([
            new T.Vector3(sign * 1.257, 1.86, 1.45),
            new T.Vector3(sign * 1.41, 2.59, 1.12),
            new T.Vector3(sign * 1.54, 2.98, .52),
            new T.Vector3(sign * 1.57, 2.85, -.43),
            new T.Vector3(sign * 1.59, 2.94, -.84),
            new T.Vector3(sign * 1.42, 2.82, -1.11),
            new T.Vector3(sign * 1.24, 1.67, -1.09),
        ])
        part(body, new T.TubeGeometry(rail, 42, .153, 16, false), satin, 0, 0, 0)
        const lower = new T.CatmullRomCurve3([
            new T.Vector3(sign * 1.257, 1.7, 1.4),
            new T.Vector3(sign * 1.5, 2.32, .55),
            new T.Vector3(sign * 1.59, 2.19, -.49),
            new T.Vector3(sign * 1.57, 2.29, -.9),
            new T.Vector3(sign * 1.3, 2.19, -1.1),
        ])
        part(body, new T.TubeGeometry(lower, 32, .181, 16, false), satin, 0, 0, 0)
        disc(body, dark, .645, .32, sign * 1.258, 3.085, -.035).rotation.z = Math.PI / 2
        disc(body, chrome, .481, .15, sign * 1.38, 3.085, -.035).rotation.z = Math.PI / 2
        disc(body, graphite, .429, .092, sign * 1.425, 3.085, -.035).rotation.z = Math.PI / 2
    }

    box(body, dark, 2.34, .65, 1.96, .24, 0, 2.017, -.17)
    const head = new T.Group()
    body.add(head)
    head.position.set(0, 2.751, .066)
    head.rotation.set(-.267, .035, .10)
    const edge: Section = [1.02, 1.274, 1.021, .493]
    const seam: Section = [1.049, 1.259, 1.006, .493]
    // The housing rolls continuously into the face, without a flat front plate.
    part(head, contour([
        [-1.085, 0, 0, .39], [-1.066, .58, .52, .39], [-1, .87, .78, .39],
        [-.885, 1.08, .99, .39], [-.69, 1.23, 1.125, .39],
        [-.42, 1.312, 1.19, .39], [-.12, 1.35, 1.218, .39],
        [.24, 1.363, 1.23, .39], [.54, 1.355, 1.225, .39],
        [.74, 1.343, 1.205, .396], [.88, 1.326, 1.155, .427],
        [.97, 1.30, 1.09, .46], edge,
    ]), finish(0x313135, .48, .31), 0, 0, 0)
    part(head, contour([edge, [1.034, 1.269, 1.015, .493], seam]), chrome, 0, 0, 0)
    const lens = contour([
        seam, [1.091, 1.238, .99, .493], [1.14, 1.194, .953, .493],
        [1.186, 1.10, .876, .493], [1.211, .95, .757, .493],
        [1.226, .73, .584, .493], [1.237, .42, .337, .493],
        [1.243, 0, 0, .493],
    ])
    const screen = makeDisplay(lens, .641, .633, .184, -.009)
    part(head, lens, screen.material, 0, 0, 0)
    // Inset below the glass, tilted with the lower curve of the housing.
    box(head, dark, .46, .209, .14, .07, 0, -.631, .909).rotation.x = .685
    box(head, glass, .414, .165, .112, .056, 0, -.648, .932).rotation.x = .685
    for (let i = -1; i <= 1; i++) box(head, dark, .07, .32, .045, .02, i * .15, .35, -1.077)

    addShadow(body)
    return { body, roll, head, screen }
}
