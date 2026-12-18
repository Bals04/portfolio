<template>
    <!-- Floating bottom tab bar (phone-style dock) -->
    <nav class="fixed bottom-3 left-1/2 z-50 w-max max-w-[calc(100vw-1rem)] -translate-x-1/2 sm:bottom-4">
        <div
            class="flex items-center gap-0.5 max-[355px]:gap-0 rounded-card border border-g300 bg-bg/95 p-1.5 shadow-[0_3px_8px_rgb(0_0_0/0.06),0_10px_30px_-6px_rgb(0_0_0/0.2)] backdrop-blur-md sm:p-2">

            <a href="#top" aria-label="Jonhyl, back to top"
                class="flex h-9 shrink-0 items-center px-1 text-ink transition-opacity hover:opacity-70 sm:px-2">
                <svg aria-hidden="true" viewBox="0 0 136 39" fill="currentColor" fill-rule="evenodd"
                    class="w-[54px] min-[390px]:w-[64px] sm:w-[102px] dark:text-[#e8e6d9]">
                    <!-- JONHyL -->
                    <path d="M10 1H15V16Q15 24 7.5 24T0 16V15H5V16Q5 19.8 7.5 19.8T10 16Z" />
                    <circle cx="29.5" cy="12.5" r="9.5" fill="none" stroke="currentColor" stroke-width="5" />
                    <path d="M44 24V1H49L59 16V1H64V24H59L49 9V24Z
                             M67 1H72V10H82V1H87V24H82V14.5H72V24H67Z
                             M90 1H95V17Q95 19 97 19H103Q105 19 105 17V1H110V27
                             Q110 34 103 34H1.5V29H103
                             Q105 29 105 27V23Q104 24 102 24H97Q90 24 90 17Z
                             M113 1H118V19.5H135V24H113Z" />
                </svg>
            </a>
            <span class="mx-0.5 h-7 w-px shrink-0 bg-g300 sm:mx-1 sm:h-8"></span>

            <!-- section links -->
            <a v-for="item in links" :key="item.id" :href="`#${item.id}`" :aria-label="item.label"
                :aria-current="active === item.id ? 'true' : undefined"
                class="flex min-w-0 flex-col items-center gap-1 rounded-[10px] px-2 py-2 transition-colors sm:px-4 max-[389px]:px-1.5 max-[355px]:px-1"
                :class="active === item.id ? 'bg-g100 text-ink' : 'text-g500 hover:bg-g50 hover:text-ink'">
                <span class="[&_svg]:h-5 [&_svg]:w-5" v-html="item.icon"></span>
                <span class="hidden font-mono text-[10px] font-medium uppercase tracking-micro sm:block">{{ item.label }}</span>
            </a>

            <!-- divider -->
            <span class="mx-0.5 h-7 w-px shrink-0 bg-g300 sm:mx-1 sm:h-8"></span>

            <!-- theme control -->
            <div class="flex items-center gap-0.5 max-[389px]:gap-0 max-[389px]:[&>button]:w-7">
                <button v-for="m in modes" :key="m.id" type="button" @click="set(m.id)" :aria-label="`${m.id} theme`"
                    :aria-pressed="theme === m.id"
                    class="flex h-8 w-8 items-center justify-center rounded-lg transition-colors"
                    :class="theme === m.id ? 'bg-ink text-bg' : 'text-g500 hover:bg-g100 hover:text-ink'" v-html="m.icon"></button>
                <button ref="soundButton" type="button" aria-label="Interface sounds" :aria-pressed="soundOn"
                    :title="soundOn ? 'Mute sounds' : 'Enable sounds'" @click="toggleSound"
                    class="flex h-8 w-8 items-center justify-center rounded-lg transition-colors"
                    :class="soundOn ? 'bg-ink text-bg' : 'text-g500 hover:bg-g100 hover:text-ink'">
                    <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none"
                        stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M3 9h4l5-4v14l-5-4H3z" />
                        <path v-if="soundOn" d="M16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14" />
                        <path v-else d="m16 10 5 5m0-5-5 5" />
                    </svg>
                </button>
            </div>
        </div>
    </nav>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { useTheme } from '~/composables/useTheme'

const { theme, init, set } = useTheme()
const active = ref('work')
const { soundOn, toggleSound, playTap, stopSounds } = useInterfaceSounds()
const soundButton = ref<HTMLButtonElement | null>(null)

function handleSound(event: PointerEvent) {
    if (!soundOn.value || !(event.target instanceof Element)) return
    if (event.type === 'pointerover' ? event.pointerType === 'touch' : event.pointerType !== 'touch') return
    const target = event.target.closest('button, a[href], [role="button"], .cursor-pointer, #work article, #stack img')
    if (!target || target === soundButton.value || target.matches(':disabled')) return
    if (event.relatedTarget instanceof Node && target.contains(event.relatedTarget)) return
    const deck = target.closest('[data-swipe-sound]')
    if (deck && event.pointerType === 'touch') return
    if (deck && event.relatedTarget instanceof Node && deck.contains(event.relatedTarget)) return
    playTap()
}

// theme icons
const sun = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>'
const moon = '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>'
const monitor = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>'

const modes = [
    { id: 'light', icon: sun },
    { id: 'dark', icon: moon },
    { id: 'system', icon: monitor },
] as const

// section icons
const folder = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>'
const spark = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/></svg>'
const briefcase = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>'
const layers = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 12l9 5 9-5"/></svg>'

const links = [
    { id: 'work', label: 'Projects', icon: folder },
    { id: 'personal', label: 'App', icon: spark },
    { id: 'experience', label: 'Career', icon: briefcase },
    { id: 'stack', label: 'Tools', icon: layers },
]

let observer: IntersectionObserver | null = null

onMounted(() => {
    init()
    soundOn.value = localStorage.getItem('interface-sounds') === 'true'
    document.addEventListener('pointerover', handleSound)
    document.addEventListener('pointerup', handleSound)
    // scroll-spy: highlight the section currently in view
    observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((e) => {
                if (e.isIntersecting) active.value = e.target.id
            })
        },
        { rootMargin: '-45% 0px -45% 0px', threshold: 0 }
    )
    links.forEach((l) => {
        const el = document.getElementById(l.id)
        if (el) observer!.observe(el)
    })
})

onUnmounted(() => {
    observer?.disconnect()
    document.removeEventListener('pointerover', handleSound)
    document.removeEventListener('pointerup', handleSound)
    stopSounds()
})
</script>
