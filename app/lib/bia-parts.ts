import * as T from 'three'
import { rounded } from '../utils/bia-tracks'

export function finish(color: number, metalness = .34, roughness = .36) {
    return new T.MeshStandardMaterial({ color, metalness, roughness })
}

export function part(parent: T.Object3D, geo: T.BufferGeometry, material: T.Material, x: number, y: number, z: number) {
    const mesh = new T.Mesh(geo, material)
    mesh.position.set(x, y, z)
    parent.add(mesh)
    return mesh
}

export function box(parent: T.Object3D, mat: T.Material, w: number, h: number, d: number,
    radius: number, x: number, y: number, z: number) {
    return part(parent, rounded(w, h, d, radius, radius > .15 ? 5 : 2), mat, x, y, z)
}

export function disc(parent: T.Object3D, mat: T.Material, r: number, depth: number, x: number, y: number, z: number) {
    return part(parent, new T.CylinderGeometry(r, r, depth, 40), mat, x, y, z)
}

export function plate(shape: T.Shape, depth: number, bevel: number) {
    return new T.ExtrudeGeometry(shape, {
        depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 4, curveSegments: 14,
    }).translate(0, 0, -depth / 2)
}

export function panel(w: number, h: number, radius: number) {
    const x = w / 2, y = h / 2
    const shape = new T.Shape()
    shape.moveTo(-x + radius, -y)
    shape.lineTo(x - radius, -y)
    shape.quadraticCurveTo(x, -y, x, -y + radius)
    shape.lineTo(x, y - radius)
    shape.quadraticCurveTo(x, y, x - radius, y)
    shape.lineTo(-x + radius, y)
    shape.quadraticCurveTo(-x, y, -x, y - radius)
    shape.lineTo(-x, -y + radius)
    shape.quadraticCurveTo(-x, -y, -x + radius, -y)
    return shape
}

// Draw the LEDs directly on the lens. Object-space coordinates keep the eyes
// attached through a turn, including the steep edges of Astro's dome.
export function makeDisplay(lens: T.BufferGeometry, width: number, height: number, gap: number, offsetY = 0) {
    lens.computeBoundingBox()
    const bounds = lens.boundingBox!
    const center = bounds.getCenter(new T.Vector3())
    const size = bounds.getSize(new T.Vector3())
    const gaze = new T.Vector2()
    const color = new T.Color()
    const open = { value: 1 }
    const material = new T.ShaderMaterial({
        uniforms: {
            gaze: { value: gaze }, led: { value: color }, open,
            origin: { value: new T.Vector2(center.x, center.y) },
            scale: { value: new T.Vector2(2 / size.x, 2 / size.y) },
            eye: { value: new T.Vector4(width, height, (width + gap) / 2, offsetY) },
        },
        vertexShader: `
            uniform vec2 origin;
            varying vec2 point;
            varying vec3 surface;
            void main() {
                point = position.xy - origin;
                surface = normalMatrix * normal;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
            }
        `,
        fragmentShader: `
            uniform vec2 gaze, scale;
            uniform vec3 led;
            uniform vec4 eye;
            uniform float open;
            varying vec2 point;
            varying vec3 surface;
            void main() {
                // A soft studio reflection slides over the top of the glass.
                vec3 n = normalize(surface);
                vec2 p = point * scale;
                vec2 spec = p + .22 * n.xy + vec2(.81, -.93);
                spec.y -= .26 * spec.x;
                float outer = exp(-dot(spec * spec, vec2(2.1, 14.)));
                float shine = exp(-dot(spec * spec, vec2(9., 94.)));
                float rim = pow(1. - clamp(n.z, 0., 1.), 4.);
                vec3 glass = vec3(.001, .0013, .002)
                    + vec3(.89, .92, 1.) * (.12 * outer + .68 * shine + .038 * rim);

                // Signed distance from a rounded LED, with a soft halo.
                vec2 q = abs(point - gaze - vec2(0., eye.w));
                q.x = abs(q.x - eye.z);
                vec2 halfSize = .5 * eye.xy * vec2(1., open);
                float radius = min(eye.x * .33, halfSize.y);
                vec2 delta = q - halfSize + radius;
                float d = length(max(delta, 0.)) + min(max(delta.x, delta.y), 0.) - radius;
                float edge = clamp(fwidth(d), .012, .05);
                float core = 1. - smoothstep(-edge, edge, d);
                float halo = .32 * exp(-max(0., d) * 14. / eye.x);
                vec3 glow = led * (core + halo * (1. - core)) + vec3(.026) * smoothstep(0., .21, -d);
                gl_FragColor = vec4(glass + glow, 1.);
                #include <colorspace_fragment>
            }
        `,
    })
    return { material, color, gaze, open }
}

export function addShadow(body: T.Group, scale = 1) {
    const shadowCanvas = document.createElement('canvas')
    shadowCanvas.width = shadowCanvas.height = 128
    const pen = shadowCanvas.getContext('2d')!
    const gradient = pen.createRadialGradient(64, 64, 0, 64, 64, 64)
    gradient.addColorStop(0, '#050608ed')
    gradient.addColorStop(.57, '#050608aa')
    gradient.addColorStop(1, '#05060800')
    pen.fillStyle = gradient
    pen.fillRect(0, 0, 128, 128)
    const shadow = new T.MeshBasicMaterial({
        map: new T.CanvasTexture(shadowCanvas), transparent: true, depthWrite: false, toneMapped: false,
    })
    const contact = new T.PlaneGeometry(3.05 * scale, 3.8 * scale)
    for (const x of [-1.4, 0, 1.4]) {
        part(body, contact, shadow, x * scale, -.008, -.1).rotation.x = -Math.PI / 2
    }
}
