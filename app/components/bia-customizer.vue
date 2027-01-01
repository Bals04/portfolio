<template>
    <button type="button" aria-haspopup="dialog" aria-label="Customize BIA" @click="open"
        class="flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-full px-2 text-xs font-medium hover:bg-g100">
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
            <path d="M3 7h4m6 0h8M3 17h9m6 0h3" stroke-linecap="round"/>
            <circle cx="10" cy="7" r="3"/><circle cx="15" cy="17" r="3"/>
        </svg>
        <span class="customize-label">Customize</span>
    </button>
    <dialog ref="panel" aria-label="Customize BIA" class="studio bg-bg text-ink" @close="editing = !!panel?.open" @click.self="panel?.close()">
        <form v-if="editing" @submit.prevent="save">
            <div class="heading flex items-center justify-between pl-2">
                <h2 class="text-lg font-semibold tracking-tight">Customize BIA</h2>
                <button type="button" aria-label="Cancel customization" autofocus class="round" @click="panel?.close()">
                    <svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
                        <path d="M6 6l12 12M18 6L6 18"/>
                    </svg>
                </button>
            </div>
            <BiaScene class="stage" preview :look="draft" :track="panel" :style="{ '--accent': eyes[draft.eye] }"
                @touchstart="start" @touchend="finish" @touchcancel="touch = null">
                <button class="round" type="button" aria-label="Previous shell" @click="step(-1)">‹</button>
                <button class="round" type="button" aria-label="Next shell" @click="step(1)">›</button>
            </BiaScene>
            <div aria-live="polite" class="sr-only">{{ draft.shell }} with {{ draft.eye }} eyes, {{ draft.background }} background</div>
            <fieldset>
                <legend>Shell</legend>
                <div class="shells">
                    <label v-for="(_, shell) in shells" :key="shell">
                        <input v-model="draft.shell" class="sr-only" type="radio" name="shell" :value="shell">
                        <span class="tile">
                            <BiaSprite still :look="{ ...draft, shell }" />
                            {{ shell }}
                        </span>
                    </label>
                </div>
            </fieldset>
            <fieldset>
                <legend>Eye color <span class="ml-1 text-xs font-normal text-g600">{{ draft.eye }}</span></legend>
                <div class="flex justify-between">
                    <label v-for="(color, eye) in eyes" :key="eye" :title="eye">
                        <input v-model="draft.eye" class="sr-only" type="radio" name="eye" :value="eye" :aria-label="eye">
                        <span class="swatch" :style="{ background: color }"></span>
                    </label>
                </div>
            </fieldset>
            <fieldset class="places">
                <legend>Background</legend>
                <div class="scenes">
                    <label v-for="(_, place) in backgrounds" :key="place">
                        <input v-model="draft.background" type="radio" class="sr-only" name="background" :value="place">
                        <span class="place" :style="{ '--scene': sceneImage(place) }">{{ place }}</span>
                    </label>
                </div>
            </fieldset>
            <div class="actions flex gap-2">
                <button class="flex flex-1 items-center justify-center gap-2 rounded-xl border border-g300 hover:bg-g100" type="button" @click="shuffle">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <path d="M3 6h2c6 0 7 12 13 12h3m-3-3 3 3-3 3M3 18h2q2 0 4-3m6-7q1-2 4-2h2m-3-3 3 3-3 3"/>
                    </svg>
                    Shuffle
                </button>
                <button type="submit" class="rounded-xl bg-ink text-bg">Save look</button>
            </div>
        </form>
    </dialog>
</template>

<script setup lang="ts">
import { backgrounds, classic, shells, eyes, saveBiaLook, type BiaLook } from '~/utils/bia-look'

const look = defineModel<BiaLook>({ required: true })
const panel = ref<HTMLDialogElement>()
const editing = ref(false)
const draft = ref({ ...classic })
const names = Object.keys(shells) as BiaLook['shell'][]
const colors = Object.keys(eyes) as BiaLook['eye'][]
const places = Object.keys(backgrounds) as BiaLook['background'][]

function sceneImage(place: BiaLook['background']) {
    return backgrounds[place] ? `url(${backgrounds[place]})` : 'none'
}

async function open() {
    draft.value = { ...look.value }
    editing.value = true
    await nextTick()
    panel.value?.showModal()
}

function save() {
    look.value = { ...draft.value }
    saveBiaLook(draft.value)
    panel.value?.close()
}

function step(direction: number) {
    const index = names.indexOf(draft.value.shell)
    draft.value.shell = names[(index + direction + names.length) % names.length]
}

function shuffle() {
    step(1 + Math.floor(Math.random() * (names.length - 1)))
    const others = colors.filter(color => color !== draft.value.eye)
    draft.value.eye = others[Math.floor(Math.random() * others.length)]
    const scenes = places.filter(place => place !== draft.value.background)
    draft.value.background = scenes[Math.floor(Math.random() * scenes.length)]
}

let touch: Touch | null = null
function start(event: TouchEvent) {
    touch = event.touches.length === 1 ? event.touches[0] : null
}

function finish(event: TouchEvent) {
    if (!touch) return
    const dx = event.changedTouches[0].clientX - touch.clientX
    const dy = event.changedTouches[0].clientY - touch.clientY
    touch = null
    if (Math.abs(dx) > Math.max(36, Math.abs(dy))) step(dx < 0 ? 1 : -1)
}
</script>

<style scoped>
.studio {
    --bia-play: running;
    width: min(420px, 100%);
    max-width: 100%;
    max-height: 100dvh;
    margin: auto;
    padding: 0;
    border-radius: 24px;
    overscroll-behavior: contain;
}
.studio::backdrop { background: rgb(0 0 0 / .48); backdrop-filter: blur(6px); }
form { padding: 12px 20px max(20px, env(safe-area-inset-bottom)); }
.round { width: 44px; height: 44px; border-radius: 50%; display: grid; place-items: center; }
.round:hover { background: rgb(var(--g100)); }
.stage {
    height: min(calc(45vw + 16px), clamp(132px, 100dvh - 498px, 200px));
    margin: 8px 0 18px;
    touch-action: pan-y pinch-zoom;
    user-select: none;
}
.stage.Studio {
    background: radial-gradient(ellipse, color-mix(in srgb, var(--accent) 17%, transparent), transparent 70%),
        radial-gradient(rgb(var(--ink) / .11) 1px, transparent 1px) center / 14px 14px, rgb(var(--g50));
}
.stage button { position: absolute; left: 8px; font: 26px/1 system-ui; background: rgb(var(--bg)); border: 1px solid rgb(var(--g200)); }
.stage button:last-child { left: auto; right: 8px; }
fieldset { min-width: 0; margin-bottom: 16px; }
.shells { display: grid; grid-template-columns: repeat(4, minmax(0,1fr)); gap: 6px; }
.scenes { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 8px; }
.place { width: 100%; display: grid; gap: 5px; text-align: center; font-size: 12px; }
.place::before {
    content: '';
    height: 40px;
    border-radius: 9px;
    background: var(--scene) center / cover, radial-gradient(rgb(var(--ink) / .28) 1px, transparent 1px) center / 8px 8px, rgb(var(--g100));
}
input:checked + .place { font-weight: 600; }
input:checked + .place::before { outline: 2px solid currentColor; outline-offset: 2px; }
.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
legend { font-weight: 600; margin-bottom: 6px; font-size: 14px; }
label { position: relative; display: grid; min-height: 44px; min-width: 44px; cursor: pointer; place-items: center; }
.tile {
    width: 100%;
    display: grid;
    justify-items: center;
    padding: 6px 0;
    border-radius: 13px;
    border: 1px solid rgb(var(--g200));
    font-size: 12px;
}
.tile .bot { height: clamp(42px, 13vw, 54px); }
input:checked + .tile { border-color: currentColor; box-shadow: inset 0 0 0 1px; background: rgb(var(--g50)); }
.swatch { display: grid; place-items: center; width: 32px; height: 32px; border-radius: 50%; }
input:checked + .swatch { outline: 2px solid currentColor; outline-offset: 3px; }
input:checked + .swatch::after { content: ''; width: 8px; height: 14px; border: solid #111; border-width: 0 2px 2px 0; transform: translateY(-1px) rotate(45deg); }
label:has(:focus-visible), button:focus-visible { outline: 2px dashed currentColor; outline-offset: 2px; }
.actions button { min-height: 48px; font-weight: 500; font-size: 14px; }
.actions button[type=submit] { flex: 1.4; }
@media (max-width: 369px) { .customize-label { display: none; } }
.actions button:focus-visible { outline-color: rgb(var(--ink)); }
@media (max-width: 639px) {
    .studio { margin-bottom: 0; border-radius: 24px 24px 0 0; }
    form { padding-inline: clamp(12px, 5vw, 24px); }
}
@media (max-height: 630px) {
    .stage { margin: 4px 0 10px; }
    fieldset { margin-bottom: 10px; }
    .place::before { height: 32px; }
    .tile { padding: 3px 0; }
}
@media (min-width: 580px) and (max-height: 510px) {
    .studio { width: min(700px, 96vw); margin: auto; border-radius: 20px; }
    form {
        display: grid;
        grid-template-columns: 1fr minmax(264px, 1.2fr);
        gap: 8px 16px;
        padding: 6px 16px max(12px, env(safe-area-inset-bottom));
    }
    .heading { grid-column: 1 / -1; }
    .stage { grid-row: 2 / 4; margin: 0; height: auto; }
    .places { grid-column: 1; grid-row: 4; }
    .places legend { margin-bottom: 4px; }
    .place::before { height: 27px; }
    .actions { align-self: end; }
    .tile .bot { height: 40px; }
    fieldset { margin: 0; }
}
@media (prefers-reduced-motion: no-preference) {
    .tile, .swatch { transition: transform 120ms ease-out; }
    label:active span:is(.swatch, .tile) { transform: scale(.96); }
}
</style>
