export const shells = {
    Classic: '/bia-desk-bot.webp',
    Arcade: '/bia-arcade.webp',
    Astro: '/bia-astro.webp',
    Mecha: '/bia-mecha.webp',
}

export const eyes = {
    Mint: '#00f7a0',
    Sky: '#25ccff',
    Violet: '#a77aff',
    Pink: '#ff59b5',
    Coral: '#ff634f',
    Honey: '#ffcd32',
}

export const backgrounds = {
    Studio: '',
    Beach: '/bia-beach.webp',
    Moon: '/bia-moon.webp',
    Forest: '/bia-forest.webp',
    City: '/bia-city.webp',
}

export type BiaLook = {
    shell: keyof typeof shells
    eye: keyof typeof eyes
    background: keyof typeof backgrounds
}
export const classic: BiaLook = { shell: 'Classic', eye: 'Mint', background: 'Studio' }
const storageKey = 'bia-look'

export function readBiaLook(): BiaLook {
    try {
        const saved = JSON.parse(localStorage.getItem(storageKey) || 'null')
        if (typeof saved?.shell === 'string' && Object.hasOwn(shells, saved.shell)
            && typeof saved.eye === 'string' && Object.hasOwn(eyes, saved.eye)) {
            const background = typeof saved.background === 'string' && Object.hasOwn(backgrounds, saved.background)
                ? saved.background : classic.background
            return { shell: saved.shell, eye: saved.eye, background }
        }
    } catch { /* Storage may be blocked or contain invalid data. */ }
    return classic
}

export function saveBiaLook(look: BiaLook) {
    try {
        localStorage.setItem(storageKey, JSON.stringify(look))
    } catch { /* The selection still applies for this session. */ }
}
