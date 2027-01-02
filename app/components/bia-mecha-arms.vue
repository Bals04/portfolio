<template>
    <svg ref="rig" class="hands" :class="{ still, thinking, speaking }" viewBox="0 0 640 640" aria-hidden="true">
        <defs>
            <image :id="id" :href="shells.Mecha" width="640" height="640" />
            <linearGradient :id="id + '-steel'" x2="0.4" y2="1">
                <stop stop-color="#f1f1f3" />
                <stop offset=".25" stop-color="#73747a" />
                <stop offset=".58" stop-color="#24252a" />
                <stop offset="1" stop-color="#09090b" />
            </linearGradient>
            <linearGradient :id="id + '-panel'" x2="0" y2="1">
                <stop stop-color="#161619" />
                <stop offset=".45" stop-color="#303033" />
                <stop offset="1" stop-color="#101012" />
            </linearGradient>
        </defs>

        <!-- Complete the face of the chassis behind Mecha's moving near hand. -->
        <g>
            <path fill="#0c0c0e" d="M285 449L350 417L413 384L450 412L394 465L380 519L343 533L286 501Z" />
            <path :fill="panel" d="M287 458H373L347 531L287 518Z" />
            <path fill="#272729" d="M283 436H318L365 408V445L322 465H283Z" />
            <path fill="#18181a" d="M319 436L365 409V445L319 465Z" />
            <path fill="none" stroke="#444448" stroke-width="3" d="M282 451H318L354 433" />
            <path fill="#202023" stroke="#101012" stroke-width="4" d="M322 477L375 451L357 525L343 529Z" />
            <circle cx="346" cy="506" r="5" :fill="steel" />
        </g>

        <g v-for="part in arms" :key="part.side" :class="part.side">
            <g :transform="`translate(${part.x} ${part.y}) rotate(35)`">
                <ellipse rx="29" ry="28" fill="#000" opacity=".42" cy="5" />
                <ellipse rx="28" ry="25" :fill="steel" />
                <ellipse rx="25" ry="22" fill="#09090b" />
                <ellipse rx="21" ry="19" :fill="panel" />
            </g>
            <g class="shoulder" :style="{ transformOrigin: part.shoulder }">
                <g class="arm" :style="{ transformOrigin: part.shoulder }">
                    <use :href="'#' + id" :style="{ clipPath: part.shaft }" />
                    <g class="wrist" :style="{ transformOrigin: part.wrist }">
                        <use v-for="jaw in part.jaws" :key="jaw.pivot" class="jaw" :href="'#' + id"
                            :style="{ clipPath: jaw.shape, transformOrigin: jaw.pivot }" />
                        <use :href="'#' + id" :style="{ clipPath: part.hub }" />
                    </g>
                </g>
            </g>
        </g>
    </svg>
</template>

<script setup lang="ts">
import { shells } from '~/utils/bia-look'

const props = defineProps<{ still?: boolean, thinking?: boolean, speaking?: boolean }>()
const id = useId()
const steel = `url(#${id}-steel)`
const panel = `url(#${id}-panel)`
const rig = ref<SVGSVGElement>()

// All pivots and outlines use the original 640px render's coordinates.
const clip = (d: string) => `path("${d}")`
const arms = [
    {
        side: 'far', x: 139, y: 397, shoulder: '139px 397px', wrist: '99px 441px',
        shaft: clip('M99 432Q96 419 104 408L125 386Q134 377 150 387Q167 398 157 414L135 451L116 452Z'),
        hub: clip('M86 444Q85 430 99 427L113 429L118 445L110 454L115 468L96 469L86 456Z'),
        jaws: [
            { pivot: '84px 448px', shape: clip('M93 439L81 437Q68 437 61 478Q62 496 85 514Q98 517 94 501L87 484L100 461Z') },
            { pivot: '118px 445px', shape: clip('M105 452L116 436Q135 433 142 475L120 508Q109 520 104 502L115 470Z') },
        ],
    },
    {
        side: 'near', x: 421, y: 399, shoulder: '421px 399px', wrist: '362px 440px',
        shaft: clip('M367 428Q370 416 382 408L408 386Q438 382 445 411L404 455Q395 463 377 451Z'),
        hub: clip('M347 440Q354 427 368 429L381 438L376 454L361 465L346 458Z'),
        jaws: [
            { pivot: '347px 443px', shape: clip('M356 439L342 433L312 452Q299 465 296 489Q299 503 307 500L325 481L357 463Z') },
            { pivot: '376px 455px', shape: clip('M364 455L379 445Q391 448 395 469L383 497L346 520Q327 524 328 509L359 482Z') },
        ],
    },
]

// The outer joint adds a short wave without overriding the current idle pose.
function greet() {
    if (!rig.value || props.still || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const shoulder = rig.value.querySelector('.far .shoulder')
    if (!shoulder || shoulder.getAnimations().length) return
    const lift = 26
    shoulder.animate([0, lift, lift * .45, lift * .9, 0].map(angle => ({ transform: `rotate(${angle}deg)` })),
        { duration: 820, easing: 'ease-in-out' })
    // Open the two fingers apart at the top of the wave.
    shoulder.querySelectorAll('.jaw').forEach((jaw, index) => {
        const open = index ? -10 : 10
        jaw.animate([0, open, 0, open, 0].map(angle => ({ transform: `rotate(${angle}deg)` })),
            { duration: 820, easing: 'ease-in-out', composite: 'add' })
    })
}
defineExpose({ greet })
</script>

<style scoped>
.hands {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    overflow: visible;
    pointer-events: none;
}
.far { --swing: 7deg; --flex: -6deg; --grip: 4deg; --offset: -1s; }
.near { --swing: -5deg; --flex: 9deg; --grip: 8deg; --offset: -5.3s; }
.jaw:first-child { --direction: -1; }
.jaw:nth-child(2) { --direction: 1; }
@media (prefers-reduced-motion: no-preference) {
    .hands:not(.still) .arm { animation: reach 8s ease-in-out infinite; }
    .hands:not(.still) .wrist { animation: flex 8s ease-in-out infinite; }
    .hands:not(.still) .jaw { animation: grip 8s ease-in-out infinite; }
    .hands.thinking .near { --swing: 13deg; --flex: 12deg; }
    .hands.speaking .near { --swing: -9deg; --flex: -7deg; }
    .hands:not(.still) :is(.arm, .wrist, .jaw) {
        animation-delay: var(--offset);
        animation-play-state: var(--bia-play, running);
    }
    .hands:is(.thinking, .speaking) .near :is(.arm, .wrist, .jaw) {
        animation-duration: 2.6s;
        animation-delay: 0s;
    }
}
@keyframes reach {
    0%, 36%, 80%, 100% { transform: none; }
    10%, 22% { transform: rotate(var(--swing)); }
    63% { transform: rotate(calc(-.45 * var(--swing))); }
}
@keyframes flex {
    0%, 4%, 32%, 88%, 100% { transform: none; }
    13%, 22% { transform: rotate(var(--flex)); }
    66% { transform: rotate(calc(-.55 * var(--flex))); }
}
@keyframes grip {
    0%, 11%, 23%, 66%, 83%, 100% { transform: none; }
    15%, 18%, 71% { transform: rotate(calc(var(--direction) * var(--grip))); }
    77% { transform: rotate(calc(var(--direction) * var(--grip) * -.65)); }
}
</style>
