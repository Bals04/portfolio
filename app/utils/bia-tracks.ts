import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

const axle = 1.61
const height = .89
const front = .31
const rear = -.55
const straight = front - rear
const arc = Math.PI * height
const perimeter = 2 * (straight + arc)
const shoes = 36
const spokes = 5

// The front drive wheel, rear idler and two return rollers touch the
// inside of the same belt. Smaller rollers turn faster for the same travel.
const wheels = [
    { z: .328, y: height, r: .718 },
    { z: -.884, y: height, r: .402 },
    { z: -.48, y: height + .528, r: .208 },
    { z: -.48, y: height - .528, r: .208 },
]

function capsule(r: number) {
    const path = new THREE.Shape()
    path.moveTo(rear, r)
    path.lineTo(front, r)
    path.absarc(front, 0, r, Math.PI / 2, -Math.PI / 2, true)
    path.lineTo(rear, -r)
    path.absarc(rear, 0, r, -Math.PI / 2, -3 * Math.PI / 2, true)
    return path
}

// Build the bevels at unit scale and move the eight rounded corners apart.
// This keeps the normals round even on the thin tread pads in Three r178.
export function rounded(width: number, height: number, depth: number, radius: number, segments = 1) {
    const bevel = Math.min(radius, width / 2, height / 2, depth / 2)
    const geometry = new RoundedBoxGeometry(1, 1, 1, segments, .25)
    const vertices = geometry.getAttribute('position')
    const normals = geometry.getAttribute('normal')
    for (let i = 0; i < vertices.count; i++) {
        const x = vertices.getX(i), y = vertices.getY(i), z = vertices.getZ(i)
        vertices.setXYZ(i,
            Math.sign(x) * (width / 2 - bevel) + normals.getX(i) * bevel,
            Math.sign(y) * (height / 2 - bevel) + normals.getY(i) * bevel,
            Math.sign(z) * (depth / 2 - bevel) + normals.getZ(i) * bevel)
    }
    return geometry
}

/** Drive the belts by cumulative forward travel and turn angle. */
export function addTracks(body: THREE.Group, scale = 1) {
    const parent = new THREE.Group()
    parent.scale.setScalar(scale)
    body.add(parent)
    const rubber = new THREE.MeshStandardMaterial({ color: 0x25262a, roughness: .78 })
    const tire = new THREE.MeshStandardMaterial({ color: 0x101114, roughness: .85 })
    const graphite = new THREE.MeshStandardMaterial({ color: 0x34363d, metalness: .46, roughness: .43 })
    const alloy = new THREE.MeshStandardMaterial({ color: 0x92939a, metalness: .58, roughness: .32 })

    // Batch repeated parts on both sides together, including the moving ones.
    function batch(geometry: THREE.BufferGeometry, material: THREE.Material, count: number, dynamic = false) {
        const mesh = new THREE.InstancedMesh(geometry, material, count)
        if (dynamic) {
            mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
            mesh.frustumCulled = false
        }
        parent.add(mesh)
        return mesh
    }

    const backing = capsule(.835)
    backing.holes.push(capsule(.745))
    const belt = batch(new THREE.ExtrudeGeometry(backing, {
        depth: .94, bevelThickness: .015, bevelSize: .009, bevelSegments: 2, curveSegments: 18,
    }).translate(0, 0, -.47).rotateY(-Math.PI / 2), tire, 2)
    const cradle = batch(new THREE.ExtrudeGeometry(capsule(.75), {
        depth: .46, bevelEnabled: false, curveSegments: 18,
    }).translate(0, 0, -.23).rotateY(-Math.PI / 2), graphite, 2)
    const tread = batch(rounded(1.02, .08, perimeter / shoes - .021, .028), rubber, 2 * shoes, true)

    const count = wheels.length * 2
    const disc = new THREE.CylinderGeometry(1, 1, 1, 32).rotateZ(Math.PI / 2)
    const drums = batch(disc, tire, count)
    const rims = batch(new THREE.TorusGeometry(.87, .061, 7, 36).rotateY(Math.PI / 2), alloy, count)
    const hubs = batch(disc, graphite, count)
    const centers = batch(disc, alloy, count)
    const bars = batch(rounded(.056, .66, .216, .027), alloy, count * spokes, true)
    const bolts = batch(new THREE.CylinderGeometry(1, 1, 1, 8).rotateZ(Math.PI / 2), alloy, count * spokes, true)

    const part = new THREE.Object3D()
    function place(mesh: THREE.InstancedMesh, i: number, x: number, y: number, z: number,
        angle = 0, sx = 1, sy = 1, sz = sy) {
        part.position.set(x, y, z)
        part.rotation.x = angle
        part.scale.set(sx, sy, sz)
        part.updateMatrix()
        mesh.setMatrixAt(i, part.matrix)
    }

    const sides = [-1, 1]
    for (const [side, sign] of sides.entries()) {
        const x = sign * axle
        place(belt, side, x, height, 0)
        place(cradle, side, x, height, 0)
        for (const [i, { y, z, r }] of wheels.entries()) {
            const index = side * wheels.length + i
            place(drums, index, x, y, z, 0, .82, r)
            place(rims, index, x + sign * .436, y, z, 0, r, r)
            place(hubs, index, x + sign * .451, y, z, 0, .068, r * .37)
            place(centers, index, x + sign * .484, y, z, 0, .026, r * .17)
        }
    }

    function roll(distance: number, turn: number) {
        for (const [side, sign] of sides.entries()) {
            const x = sign * axle
            // Smaller wheels turn faster going straight. On a pivot the
            // axle spacing shrinks by the same proportion as the wheels.
            const travel = distance / scale - turn * x
            const phase = ((travel % perimeter) + perimeter) % perimeter
            // A straight run, half turn, return run and second half turn.
            // Sample at the road surface and inset each pad by half its depth.
            for (let i = 0; i < shoes; i++) {
                const s = (phase + i * perimeter / shoes) % perimeter
                let angle: number, z: number
                if (s < straight) {
                    angle = 0
                    z = rear + s
                } else if (s < straight + arc) {
                    angle = (s - straight) / height
                    z = front
                } else if (s < 2 * straight + arc) {
                    angle = Math.PI
                    z = front - (s - straight - arc)
                } else {
                    angle = Math.PI + (s - 2 * straight - arc) / height
                    z = rear
                }
                const radius = height - .04
                place(tread, side * shoes + i, x, height + Math.cos(angle) * radius, z + Math.sin(angle) * radius, angle)
            }
            for (const [i, { y, z, r }] of wheels.entries()) {
                for (let j = 0; j < spokes; j++) {
                    const angle = travel / r + j * 2 * Math.PI / spokes
                    const dy = Math.cos(angle) * r
                    const dz = Math.sin(angle) * r
                    const index = (side * wheels.length + i) * spokes + j
                    place(bars, index, x + sign * .438, y + .57 * dy, z + .57 * dz, angle + .18, 1, r)
                    place(bolts, index, x + sign * .49, y + .275 * dy, z + .275 * dz, angle, .018, .045 * r)
                }
            }
        }
        tread.instanceMatrix.needsUpdate = bars.instanceMatrix.needsUpdate = bolts.instanceMatrix.needsUpdate = true
    }

    roll(0, 0)
    return roll
}
