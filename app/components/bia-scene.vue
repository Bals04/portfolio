<template>
    <div class="scene" :class="[look.background, { scenic }]"
        :style="{ backgroundImage: scenic ? `url(${backgrounds[look.background]})` : undefined }">
        <BiaSprite :key="look.shell" :look="look" :track="track" :pixel="scenic"
            :class="preview ? 'preview' : 'mascot'" />
        <div v-if="scenic" class="air" aria-hidden="true">
            <i></i><i></i><i></i>
        </div>
        <slot />
    </div>
</template>

<script setup lang="ts">
import { backgrounds, type BiaLook } from '~/utils/bia-look'

const props = defineProps<{ look: BiaLook, track: HTMLElement | null | undefined, preview?: boolean }>()
const scenic = computed(() => !!backgrounds[props.look.background])
</script>

<style scoped>
.scene {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 18px;
}
.scene .bot { height: 100%; }
.scene .preview { height: calc(100% - 16px); }
/* All four environments share a 256 x 128 grid. Anchor the crop at the
   tread line so the terrain never rises or falls as the panel resizes. */
.scenic {
    overflow: hidden;
    background-size: cover;
    background-position: 50% 87%;
    isolation: isolate;
    container-type: size;
}
.scenic .pixel {
    position: absolute;
    height: 84%;
    top: 10.5%;
}
.Beach { --light: 0%; }
.Moon { --light: calc(100% / 3); }
.Forest { --light: calc(200% / 3); }
.City { --light: 100%; }

/* Use the same crop as the background, keeping glints on the water and
   lights on the skyline. The particles never intercept taps or swipes. */
.air {
    position: absolute;
    width: max(100cqw, 200cqh);
    aspect-ratio: 2;
    top: 87%;
    transform: translateY(-87%);
    pointer-events: none;
    container-type: inline-size;
}
.air i {
    position: absolute;
    display: block;
    width: .8%;
    aspect-ratio: 1;
    background: currentColor;
}
.Beach .air, .Moon .air, .City .air { z-index: -1; }
.Beach i {
    color: #fffbd2;
    width: 4%;
    height: 1%;
    left: 22%;
    top: 56%;
    box-shadow: 4cqw 2cqw 0 -.2px, -3cqw 3.2cqw;
}
.Beach i:nth-child(2) { left: 67%; top: 59%; width: 2%; }
.Beach i:last-child { left: 29%; top: 51%; width: 1.6%; }
.Moon i {
    top: 22%;
    left: 18%;
    width: 2%;
    color: #efffff;
    clip-path: polygon(40% 0,60% 0,60% 40%,100% 40%,100% 60%,60% 60%,60% 100%,40% 100%,40% 60%,0 60%,0 40%,40% 40%);
}
.Moon i:nth-child(2) { top: 43%; left: 86%; }
.Moon i:last-child { top: 10%; left: 57%; }
.Forest i { top: 76%; left: 29%; color: #fffba1; box-shadow: 0 0 5px 2px #ffde438c; }
.Forest i:nth-child(2) { top: 70%; left: 73%; }
.Forest i:last-child { top: 49%; left: 37%; }
.City i { top: 14%; left: 78%; color: #a9ffff; box-shadow: 0 0 4px 1px #56cbff; }
.City i:nth-child(2) { top: 40%; left: 19%; color: #ffe4ff; box-shadow: 0 0 5px 1px #ff56b0; }
.City i:last-child { top: 77%; left: 68%; width: 5%; height: 1%; color: #91f9ff; }

@media (prefers-reduced-motion: no-preference) {
    .air i { animation: shimmer 4s ease-in-out infinite; }
    .Beach i { animation: ripple 4.8s steps(7) infinite; }
    .Forest i { animation: firefly 9s ease-in-out infinite; }
    .scene .air i:nth-child(2) { animation-delay: -2.7s; }
    .scene .air i:last-child { animation-delay: -6.2s; }
    .scene .air i { animation-play-state: var(--bia-play, running); }
    .preview { animation: arrive 190ms ease-out; }
}
@keyframes arrive { from { opacity: .4; transform: translateY(4px); } }
@keyframes shimmer {
    0%, 52%, 100% { opacity: .12; }
    33% { opacity: 1; }
}
@keyframes ripple {
    0%, 100% { opacity: .15; transform: translateX(-25%); }
    50% { opacity: 1; transform: translate(30%, .7cqw); }
}
@keyframes firefly {
    0%, 100% { opacity: 0; transform: translate(0, 0); }
    25% { opacity: 1; transform: translate(4cqw, -5cqw); }
    55% { opacity: .3; transform: translate(-1cqw, -8cqw); }
    78% { opacity: 1; transform: translate(-3cqw, -4cqw); }
}
</style>
