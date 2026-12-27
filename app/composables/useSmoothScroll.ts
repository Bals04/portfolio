import Lenis from 'lenis'
import 'lenis/dist/lenis.css'

export function useSmoothScroll() {
    let motion: MediaQueryList
    let lenis: Lenis | undefined

    function syncMotion() {
        lenis?.destroy()
        lenis = motion.matches ? undefined : new Lenis({
            autoRaf: true,
            anchors: true,
            lerp: 0.11,
            // Keep scrolling inside the chat, resume and contact dialogs native.
            prevent: node => node.matches('dialog, [role="dialog"]'),
        })
    }

    onMounted(() => {
        motion = window.matchMedia('(prefers-reduced-motion: reduce)')
        motion.addEventListener('change', syncMotion)
        syncMotion()
    })

    onUnmounted(() => {
        motion.removeEventListener('change', syncMotion)
        lenis?.destroy()
    })
}
