<template>
    <button type="button" aria-haspopup="dialog" aria-label="Customize BIA" @click="open"
        class="flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-full px-2 text-xs font-medium hover:bg-g100">
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
            <path d="M3 7h4m6 0h8M3 17h9m6 0h3" stroke-linecap="round"/>
            <circle cx="10" cy="7" r="3"/><circle cx="15" cy="17" r="3"/>
        </svg>
        <span class="customize-label">Customize</span>
    </button>
    <dialog ref="panel" aria-label="Customize BIA" class="studio"
        @close="editing = !!panel?.open" @click.self="panel?.close()">
        <form v-if="editing" :style="{ '--accent': eyes[draft.eye] }" @submit.prevent="save" @keydown="navigate">
            <div class="heading">
                <h2>
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M12 3 2 8l10 5 10-5-10-5ZM2 12l10 5 10-5M2 16l10 5 10-5"/>
                    </svg>
                    Customize BIA
                </h2>
                <button type="button" aria-label="Cancel customization" autofocus class="round" @click="panel?.close()">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
                </button>
            </div>
            <div class="stage" @touchstart="start" @touchend="finish" @touchcancel="touch = null">
                <div class="platform" aria-hidden="true"></div>
                <span class="drive-hint" aria-hidden="true">Drag to drive · Tap to turn</span>
                <BiaSprite class="preview" :look="draft" :track="panel" />
                <button class="round" type="button" aria-label="Previous shell" @click="step(-1)">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg>
                </button>
                <button class="round" type="button" aria-label="Next shell" @click="step(1)">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>
                </button>
            </div>
            <div aria-live="polite" class="sr-only">{{ draft.shell }} with {{ draft.eye }} eyes</div>
            <fieldset class="shells">
                <legend>Shell <span aria-hidden="true">{{ String(index + 1).padStart(2, '0') }} / {{ String(names.length).padStart(2, '0') }}</span></legend>
                <strong :key="draft.shell">{{ draft.shell }}</strong>
                <div class="pages">
                    <label v-for="shell in names" :key="shell" :title="shell">
                        <input v-model="draft.shell" class="sr-only" type="radio" name="shell" :value="shell" :aria-label="shell">
                        <span class="dot"></span>
                    </label>
                </div>
            </fieldset>
            <fieldset class="colors">
                <legend>Eye color <span aria-hidden="true">{{ draft.eye }}</span></legend>
                <div class="palette">
                    <label v-for="(color, eye) in eyes" :key="eye" :title="eye">
                        <input v-model="draft.eye" class="sr-only" type="radio" name="eye" :value="eye" :aria-label="eye">
                        <span class="swatch" :style="{ '--gem': color }"></span>
                    </label>
                </div>
            </fieldset>
            <div class="actions">
                <button type="button" aria-label="Shuffle" title="Shuffle" @click="shuffle">
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M3 6h3c6 0 6 12 12 12h3m-3-3 3 3-3 3M3 18h3c2 0 3-1 4-3m4-6c1-2 2-3 4-3h3m-3-3 3 3-3 3"/>
                    </svg>
                </button>
                <button type="submit">
                    Equip look
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12l5 5L20 6"/></svg>
                </button>
            </div>
        </form>
    </dialog>
</template>

<script setup lang="ts">
import { classic, shells, eyes, saveBiaLook, type BiaLook } from '~/utils/bia-look'

const look = defineModel<BiaLook>({ required: true })
const panel = ref<HTMLDialogElement>()
const editing = ref(false)
const draft = ref({ ...classic })
const names = Object.keys(shells) as BiaLook['shell'][]
const colors = Object.keys(eyes) as BiaLook['eye'][]

const index = computed(() => names.indexOf(draft.value.shell))
watch(index, (current, previous) => {
    if (!panel.value?.open || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const distance = (current - previous + names.length) % names.length
    const offset = distance > names.length / 2 ? -18 : 18
    panel.value.querySelector('.preview')?.animate([
        { opacity: .35, transform: `translateX(${offset}px)` },
        { opacity: 1, transform: 'none' },
    ], { duration: 200, easing: 'cubic-bezier(.2,.75,.32,1)' })
})

async function open() {
    draft.value = { ...look.value }
    editing.value = true
    await nextTick()
    panel.value?.showModal()
    // Warm the other shells only when the picker is actually opened.
    for (const shell of names) {
        if (shell !== draft.value.shell) new Image().src = shells[shell]
    }
}

function save() {
    look.value = { ...draft.value }
    saveBiaLook(draft.value)
    panel.value?.close()
}

function step(direction: number) {
    draft.value.shell = names[(index.value + direction + names.length) % names.length]
}

function navigate(event: KeyboardEvent) {
    // Leave arrow keys to the focused color, shell or 3D model.
    if (event.target instanceof HTMLInputElement || event.target instanceof HTMLCanvasElement) return
    if (event.altKey || event.ctrlKey || event.metaKey) return
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    step(event.key === 'ArrowRight' ? 1 : -1)
}

function shuffle() {
    step(1 + Math.floor(Math.random() * (names.length - 1)))
    const others = colors.filter(color => color !== draft.value.eye)
    draft.value.eye = others[Math.floor(Math.random() * others.length)]
}

let touch: Touch | null = null
function start(event: TouchEvent) {
    // Drag on the bot to steer. Swipe beside it to switch shells.
    touch = event.touches.length === 1 && !(event.target instanceof HTMLCanvasElement) ? event.touches[0] : null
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
    width: min(360px, 100%);
    max-width: 100%;
    max-height: 100dvh;
    margin: auto;
    padding: 0;
    border: 0;
    border-radius: 30px;
    overscroll-behavior: contain;
    background: #101214;
    color: white;
    color-scheme: dark;
    box-shadow: 0 12px 48px #0005, 0 0 0 1px #ffffff14;
}
.studio::backdrop { background: rgb(4 6 9 / .53); backdrop-filter: blur(8px); }
form {
    --glow: color-mix(in srgb, var(--accent), white 30%);
    --inset: clamp(16px, 6vw, 23px);
    --bottom: max(23px, env(safe-area-inset-bottom));
    background: radial-gradient(ellipse 86% 39% at 50% 32%, color-mix(in srgb, var(--glow) 23%, transparent), transparent);
    padding-bottom: var(--bottom);
}
form svg {
    width: 21px;
    height: 21px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.8;
    stroke-linecap: round;
    stroke-linejoin: round;
}
.heading, h2, .actions, .actions button, .palette, .pages { display: flex; align-items: center; }
.heading { height: 72px; justify-content: space-between; padding: 0 13px 0 var(--inset); }
h2 { gap: 10px; font-size: 17px; font-weight: 650; letter-spacing: -.5px; }
h2 svg { width: 24px; height: 24px; color: var(--accent); }
.round, label {
    position: relative;
    width: 44px;
    height: 44px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    cursor: pointer;
}
.round { background: #ffffff0a; border: 1px solid #ffffff21; }
.heading .round { border: 4px solid transparent; background-clip: padding-box; }
.heading .round::after { content: ''; position: absolute; inset: 0; border: 1px solid #ffffff16; border-radius: 50%; }

.stage {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    container-type: size;
    height: clamp(130px, 100dvh - 374px - var(--bottom), 253px);
    touch-action: pan-y pinch-zoom;
    user-select: none;
}
.stage .preview {
    position: absolute;
    bottom: 7%;
    height: min(92%, 100cqw - 120px);
}
.drive-hint {
    position: absolute;
    top: -9px;
    font-size: 11px;
    color: #c0c8c8;
    opacity: 0;
    pointer-events: none;
}
.stage:has(canvas[data-ready]) .drive-hint { opacity: 1; }
.stage button { position: absolute; left: 16px; }
.stage button:last-child { left: auto; right: 16px; }
.platform, .platform::before, .platform::after { position: absolute; border-radius: 50%; }
.platform {
    bottom: 4%;
    width: min(75%, 116cqh);
    height: 17%;
    background: radial-gradient(ellipse, color-mix(in srgb, var(--glow) 46%, #243237), #142022 68%);
    box-shadow: 0 1px 0 var(--glow), 0 6px 0 -1px #192429, 0 7px 0 -1px #465253, 0 11px 1px #0a0c0d, 0 17px 17px #030b0aba;
}
.platform::before {
    content: '';
    inset: 8% 4%;
    border: 1px solid color-mix(in srgb, var(--accent), white 60%);
    box-shadow: 0 0 9px var(--accent), inset 0 0 8px var(--accent);
}
.platform::after { content: ''; inset: -5px -6%; border: 1px solid color-mix(in srgb, var(--accent) 19%, transparent); }

fieldset { min-width: 0; }
.shells { text-align: center; margin-top: 15px; }
.shells legend {
    margin: auto;
    font: 600 11px/16px ui-monospace, monospace;
    text-transform: uppercase;
    color: #a3b5b2;
    letter-spacing: 1.4px;
}
.shells strong { display: block; margin-top: 3px; font-size: 33px; line-height: 40px; letter-spacing: -1.4px; }
.pages { justify-content: center; }
.dot { width: 12px; height: 5px; border-radius: 6px; background: #ffffff40; }
input:checked + .dot { width: 31px; background: var(--accent); }

.colors { margin: 5px var(--inset) 0; }
.colors legend {
    width: 100%;
    padding-top: 18px;
    line-height: 20px;
    border-top: 1px solid #ffffff17;
    font-weight: 600;
    font-size: 14px;
}
.colors legend span { float: right; color: var(--glow); }
.palette { justify-content: space-between; margin: 14px -5px 0; }
.palette label { border-radius: 15px; flex: none; }
.swatch {
    --rim: #ffffff26;
    width: 32px;
    height: 32px;
    border-radius: 9px;
    background: radial-gradient(ellipse 90% 65% at 25% 0%, #ffffff9c, transparent 82%),
        linear-gradient(165deg, #ffffff17, transparent 50%, #0002), var(--gem);
    box-shadow: inset 0 1px 1px #fffb, inset 0 -2px 2px #0003,
        0 0 0 3px #070809, 0 0 0 4px var(--rim);
}
input:checked + .swatch {
    --rim: var(--gem);
    outline: 2px solid var(--rim);
    outline-offset: 3px;
    filter: drop-shadow(0 0 7px color-mix(in srgb, var(--gem) 38%, transparent));
}

.actions { margin: 24px var(--inset) 0; gap: 10px; }
.actions button {
    width: 54px;
    height: 54px;
    justify-content: center;
    border-radius: 15px;
    gap: 12px;
    background: #232627;
    border: 1px solid #ffffff16;
}
.actions button[type=submit] {
    flex: 1;
    font-size: 16px;
    font-weight: 700;
    background: linear-gradient(color-mix(in srgb, var(--accent), white 48%), var(--glow));
    color: #0d1315;
    box-shadow: 0 2px 0 color-mix(in srgb, var(--accent), #000 35%), inset 0 1px 0 #ffffffa3;
}
form label:has(:focus-visible), form button:focus-visible { outline: 2px dashed white; outline-offset: 3px; }
@media (hover: hover) {
    form button:hover { filter: brightness(1.12); }
    .round:hover { background-color: #ffffff1c; }
    label:hover .swatch, label:hover .dot { transform: scale(1.1); }
}
@media (max-width: 369px) { .customize-label { display: none; } }
@media (max-width: 639px) {
    .studio { width: min(420px, 100%); margin-bottom: 0; border-radius: 28px 28px 0 0; }
}
@media (max-height: 560px) {
    .heading { height: 54px; }
    .shells { margin-top: 10px; }
    .colors { margin-top: 0; }
    .colors legend { padding-top: 8px; }
    .palette { margin-top: 6px; }
    .actions { margin-top: 12px; }
    .actions button { height: 48px; }
    .stage { height: clamp(120px, 100dvh - 310px - var(--bottom), 220px); }
}
@media (min-width: 568px) and (max-height: 560px) {
    .studio { width: min(712px, 100%); margin: auto; border-radius: 20px; }
    form {
        --inset: 0px;
        display: grid;
        grid-template-columns: 1fr minmax(264px, .95fr);
        padding: 0 18px max(14px, env(safe-area-inset-bottom));
        background-size: 50% 100%;
        background-position: left;
        background-repeat: no-repeat;
    }
    .heading { grid-column: 1 / -1; padding-right: 0; }
    .stage { grid-row: 2 / 5; height: auto; margin-right: 12px; }
    .stage .preview { height: min(91%, 100cqw - 88px); }
    .stage button { left: 0; }
    .stage button:last-child { right: 0; }
    .shells { margin-top: 0; }
    .actions button { height: 46px; }
}
@media (prefers-reduced-motion: no-preference) {
    .shells strong, input:checked + .swatch { animation: select 180ms ease-out; }
    form button, .swatch, .dot { transition: transform 130ms ease-out, width 160ms ease-out; }
    form button:active, label:active span { transform: scale(.95); }
}
@keyframes select { from { opacity: .6; transform: scale(.92); } }
</style>
