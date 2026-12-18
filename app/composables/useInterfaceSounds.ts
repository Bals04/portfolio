import { ref } from 'vue'

const soundOn = ref(false)
let tap: HTMLAudioElement | undefined
let swipe: HTMLAudioElement | undefined
let nextTap = 0

function play(clip: HTMLAudioElement) {
    clip.currentTime = 0
    // Playback may be blocked until the first gesture after a reload.
    void clip.play().catch(() => {})
}

function playTap() {
    if (!soundOn.value || performance.now() < nextTap) return
    nextTap = performance.now() + 100
    tap ??= new Audio('/hover.wav')
    play(tap)
}

function playSwipe() {
    if (!soundOn.value) return
    tap?.pause()
    swipe ??= new Audio('/card-swipe.wav')
    play(swipe)
}

function stopSounds() {
    tap?.pause()
    swipe?.pause()
    nextTap = 0
}

function toggleSound() {
    soundOn.value = !soundOn.value
    if (soundOn.value) playTap()
    else stopSounds()
    localStorage.setItem('interface-sounds', String(soundOn.value))
}

export function useInterfaceSounds() {
    return { soundOn, toggleSound, playTap, playSwipe, stopSounds }
}
