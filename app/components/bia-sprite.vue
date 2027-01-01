<template>
    <span ref="bot" class="bot" :class="[look.shell, { thinking, speaking, still, pixel }]"
        :style="{ '--led': eyes[look.eye], '--atlas': pixel ? `url(/bia-pixel-${look.shell.toLowerCase()}.webp)` : undefined }" aria-hidden="true">
        <span v-if="pixel" class="tracks"></span>
        <span v-else class="joint"></span>
        <span ref="head" class="head">
            <img v-if="!pixel" :src="shells[look.shell]" alt="" width="640" height="640" draggable="false" />
            <span class="screen">
                <span class="eyes">
                    <span class="eye"></span>
                    <span class="eye"></span>
                </span>
            </span>
        </span>
        <span v-if="pixel" class="bumper"></span>
        <img v-else class="base" :src="shells[look.shell]" alt="" width="640" height="640" draggable="false" />
    </span>
</template>

<script setup lang="ts">
import { ref, watchEffect } from 'vue'
import { shells, eyes, type BiaLook } from '~/utils/bia-look'

const props = defineProps<{
    look: BiaLook
    thinking?: boolean
    speaking?: boolean
    still?: boolean
    pixel?: boolean
    track?: HTMLElement | null
}>()

// Measure the fixed chassis so moving the head doesn't feed back into the gaze.
const bot = ref<HTMLElement | null>(null)
const head = ref<HTMLElement | null>(null)
watchEffect((onCleanup) => {
    const panel = props.track
    const body = bot.value
    const neck = head.value
    if (!panel || !body || !neck) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const reset = () => {
        body.style.removeProperty('--gaze')
        body.style.removeProperty('--turn')
        body.style.removeProperty('--pitch')
    }
    const look = (event: PointerEvent) => {
        if (event.pointerType !== 'mouse' || reduced.matches || panel.querySelector('dialog[open]')) return
        // The native dialog receives pointer events from its backdrop, too.
        if (event.target === panel) return reset()

        const rect = body.getBoundingClientRect()
        const dx = event.clientX - rect.left - rect.width / 2
        const dy = event.clientY - rect.top - rect.height * .36
        // Bound the gaze to the black glass, even at the corners of the dialog.
        const distance = Math.hypot(dx, dy, 90)
        body.style.setProperty('--gaze', `translate(${9 * dx / distance}%, ${24 * dy / distance}%)`)
        body.style.setProperty('--turn', String(dx / distance))
        body.style.setProperty('--pitch', String(dy / distance))
    }
    // A quick double take on tap, layered over the current pose.
    let reaction: Animation | undefined
    const perkUp = () => {
        if (reduced.matches) return
        reaction?.cancel()
        reaction = neck.animate([
            { transform: 'none' },
            { transform: 'translateY(1%)', offset: .2 },
            { transform: 'translateY(-1.6%) rotate(-1.5deg)', offset: .52 },
            { transform: 'none' },
        ], { duration: 460, easing: 'ease-in-out', composite: 'add' })
    }
    body.addEventListener('click', perkUp)
    panel.addEventListener('pointermove', look)
    panel.addEventListener('pointerleave', reset)
    panel.addEventListener('close', reset)
    onCleanup(() => {
        reaction?.cancel()
        body.removeEventListener('click', perkUp)
        panel.removeEventListener('pointermove', look)
        panel.removeEventListener('pointerleave', reset)
        panel.removeEventListener('close', reset)
    })
})
</script>

<style scoped>
.bot {
    display: inline-block;
    position: relative;
    flex: none;
    vertical-align: middle;
    height: 44px;
    aspect-ratio: 1;
    container-type: inline-size;
    user-select: none;
}

.bot:not(.pixel)::before {
    content: '';
    position: absolute;
    inset: 84% 0 1%;
    background: radial-gradient(ellipse, #07090bc4, #07090b42 49%, transparent 72%);
}

.bot img, .head {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
}

/* Trace each shell's joint once. The same edge cuts the moving head and
   the stationary foreground from the same cached WebP. */
.Classic {
    --seam: 0 31%, 22.5% 31%, 23% 41%, 25% 47%, 30% 51%, 36% 53%, 51% 53%, 60% 51%, 63% 40%, 67% 33%, 71% 30%, 75% 30%, 75% 21%, 100% 21%;
    --pivot: 45% 50%;
    --socket: 21% 32%, 43% 28%, 68% 19%, 76% 22%, 79% 31%, 65% 53%, 36% 56%, 27% 49%, 21% 40%;
    --tilt: 2.6deg;
}
.Arcade {
    --seam: 0 72%, 19% 72%, 64% 73%, 70% 70%, 79% 67%, 100% 67%;
    --pivot: 50% 72%;
    --socket: 19% 64%, 80% 59%, 80% 72%, 66% 76%, 19% 75%;
    --tilt: 1.8deg;
}
.Astro {
    --seam: 0 55%, 31% 55%, 38% 56.5%, 51% 56.5%, 63% 54%, 69% 51%, 73% 46%, 100% 46%;
    --pivot: 49% 55%;
    --socket: 31% 44%, 69% 36%, 74% 46%, 72% 54%, 54% 60%, 33% 59%, 30% 54%;
    --tilt: 4.5deg;
}
.Mecha {
    --seam: 0 43%, 27.5% 43%, 28% 49%, 31% 53%, 37% 54.5%, 53% 54.5%, 59% 53%, 63% 48%, 66% 44%, 76% 40%, 100% 40%;
    --pivot: 48% 54%;
    --socket: 28% 39%, 73% 33%, 75% 41%, 61% 57%, 31% 56%, 26% 48%, 26% 43%;
    --tilt: 3deg;
}
.joint {
    position: absolute;
    inset: 0;
    clip-path: polygon(var(--socket));
    background: linear-gradient(90deg, #070709 23%, #27272a 28%, #080809 40% 66%, #222226 72%, #09090a 78%);
}
.head { transform-origin: var(--pivot); }
.head img { clip-path: polygon(0 0, var(--seam), 100% 0); }
.base { clip-path: polygon(0 100%, var(--seam), 100% 100%); }
.still .base, .still .joint { display: none; }
.still .head img { clip-path: none; }
@media (prefers-reduced-motion: reduce) {
    .base, .joint { display: none; }
    .head img { clip-path: none; }
}

/* The eye pair follows the perspective of the blank display in the render. */
.screen {
    position: absolute;
    left: 30.5%;
    top: 23%;
    width: 27.5%;
    height: 12.5%;
    transform: rotate(-3.5deg) skewX(-5deg);
}

.Arcade .screen { left: 40%; top: 40%; width: 20%; height: 8.5%; transform: rotate(-2deg) skewX(-7deg); }
.Astro .screen { left: 31.5%; top: 31%; width: 22%; height: 9.5%; }
.Mecha .screen { left: 36%; top: 36.5%; width: 18%; height: 8%; transform: rotate(-1deg) skewX(-5deg); }

/* 96 x 104 tiles. Each lighting palette occupies a column, with separate
   rows for the grounded chassis, articulated head, and front hardware. */
.pixel { aspect-ratio: 96 / 104; }
.pixel :is(.tracks, .head, .bumper) {
    position: absolute;
    inset: 0;
    background-image: var(--atlas);
    background-size: 400% 300%;
    background-position-x: var(--light);
    image-rendering: pixelated;
}
.pixel .head { background-position-y: 50%; }
.pixel .bumper { background-position-y: 100%; }
.pixel .screen { transform: none; }
.pixel.Classic .screen { left: 29%; top: 21%; width: 28%; height: 12%; }
.pixel.Arcade .screen { left: 35%; top: 31%; width: 24%; height: 10%; }
.pixel.Astro .screen { left: 28%; top: 26%; width: 27%; height: 12%; }
.pixel.Mecha .screen { left: 34%; top: 31.5%; width: 24%; height: 10%; }
.pixel .eye {
    border-radius: 0;
    clip-path: polygon(15% 0, 85% 0, 85% 10%, 100% 10%, 100% 90%, 85% 90%, 85% 100%, 15% 100%, 15% 90%, 0 90%, 0 10%, 15% 10%);
    box-shadow: none;
}
.pixel .eyes { filter: drop-shadow(0 0 2.5cqw color-mix(in srgb, var(--led) 65%, transparent)); }

.eyes {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 100%;
}

.eye {
    width: 44%;
    height: 100%;
    border-radius: 33%;
    background: radial-gradient(ellipse, color-mix(in srgb, var(--led), white 24%), var(--led) 70%);
    box-shadow: 0 0 1.3cqw var(--led), 0 0 5cqw 1cqw color-mix(in srgb, var(--led) 50%, transparent);
}

.eye:first-child {
    width: 42%;
    height: 94%;
}

.thinking { height: 68px; }
.thinking .eyes { transform: translate(11%, -27%); }
.thinking .eye:first-child { transform: scaleY(.48); }
.speaking .eye { border-radius: 48% 48% 26% 26%; }

@media (prefers-reduced-motion: no-preference) {
    .bot:not(.still) .head {
        rotate: calc(var(--turn, 0) * var(--tilt) * .7);
        translate: 0 calc(var(--pitch, 0) * 1%);
        transition: rotate 340ms ease-out, translate 280ms ease-out;
        animation: curious 11s ease-in-out infinite;
    }
    .bot.thinking .head { animation: consider 2.5s ease-in-out infinite; }
    .bot.speaking .head { animation: nod 1.2s ease-in-out infinite; }
    .pixel.Mecha:not(.still) .bumper, .pixel.Classic:not(.still) .bumper {
        animation: lift 11s ease-in-out infinite;
    }
    .eyes {
        transform: var(--gaze, none);
        transition: transform 160ms ease-out;
    }
    .bot:not(.speaking, .thinking, .still) .eyes { animation: glance 11s ease-in-out infinite; }
    .bot:not(.speaking, .thinking, .still) .eye { animation: blink 10s ease-in-out infinite; }
    .thinking .eyes { animation: ponder 2.5s ease-in-out infinite; }
    .thinking .eye { animation: squint 2.5s ease-in-out infinite; }
    .thinking .eye:last-child { animation-delay: -1.25s; }
    .speaking .eyes { animation: speak 1.2s ease-in-out infinite; }
    .bot :is(.head, .eyes, .eye, .bumper) { animation-play-state: var(--bia-play, running) !important; }
}

@keyframes lift {
    0%, 5%, 21%, 54%, 72%, 100% { transform: none; }
    10%, 14% { transform: translateY(-1.3%); }
    59% { transform: translateY(-.85%); }
    64% { transform: translateY(-.5%); }
}

/* Eyes lead, then the neck catches up and settles. */
@keyframes curious {
    0%, 26%, 45%, 78%, 100% { transform: none; }
    7% { transform: translateY(-1.1%) rotate(var(--tilt)); }
    12% { transform: translateY(-.55%) rotate(calc(.78 * var(--tilt))); }
    18% { transform: translateY(-.95%) rotate(calc(.9 * var(--tilt))); }
    32% { transform: translateY(.8%) rotate(calc(-.3 * var(--tilt))); }
    36% { transform: translateY(-.25%); }
    50% { transform: translate(-.8%, -.9%) rotate(calc(-.92 * var(--tilt))); }
    60% { transform: translate(-.55%, .35%) rotate(calc(-.7 * var(--tilt))); }
    66% { transform: translate(-.45%, -.4%) rotate(calc(-.55 * var(--tilt))); }
    73% { transform: translateY(.8%); }
    88% { transform: translateY(-.95%) rotate(calc(.35 * var(--tilt))); }
    93% { transform: translateY(.2%); }
}

@keyframes glance {
    0%, 21%, 44%, 70%, 92%, 100% { translate: 0; }
    3%, 17% { translate: 8% -10%; }
    30%, 33% { translate: 0 10%; }
    47%, 55% { translate: -8% -6%; }
    58%, 65% { translate: -6% 9%; }
    83%, 89% { translate: 2% -12%; }
}

@keyframes consider {
    0%, 100% { transform: none; }
    14%, 34% { transform: translateY(-1.3%) rotate(var(--tilt)); }
    44% { transform: translateY(.7%); }
    58%, 84% { transform: translateY(-.9%) rotate(calc(-1 * var(--tilt))); }
}

@keyframes nod {
    0%, 45%, 100% { transform: none; }
    20% { transform: translateY(1.6%) rotate(calc(.55 * var(--tilt))); }
    65% { transform: translateY(1%) rotate(calc(-.35 * var(--tilt))); }
}

@keyframes blink {
    0%, 14%, 16%, 47%, 49%, 50%, 52%, 85%, 87%, 100% { transform: scaleY(1); }
    15%, 48%, 51%, 86% { transform: scaleY(.12); }
}

@keyframes ponder {
    0%, 34%, 100% { transform: translate(11%, -27%); }
    50%, 84% { transform: translate(-10%, -20%); }
}

@keyframes squint {
    0%, 34%, 100% { transform: scaleY(.48); }
    50%, 84% { transform: scaleY(1); }
}

@keyframes speak {
    0%, 45%, 100% { transform: scaleY(1); }
    20% { transform: scaleY(.62); }
    65% { transform: scaleY(.78); }
}
</style>
