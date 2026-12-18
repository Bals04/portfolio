<template>
    <section id="work" ref="sectionRef" class="relative px-4 md:px-6 py-14 md:py-20 border-t border-g200">
        <div class="mx-auto max-w-4xl">

            <!-- header + view toggle -->
            <div class="reveal mb-12 flex items-end justify-between gap-4" :class="{ in: visible }">
                <div>
                    <p class="font-mono text-[10px] uppercase tracking-micro text-g400 mb-3">02 — projects</p>
                    <h2 class="font-pixel text-4xl md:text-5xl text-ink">Projects</h2>
                </div>

                <div class="inline-flex items-center gap-0.5 rounded-full border border-g200 p-0.5">
                    <button v-for="v in views" :key="v.id" type="button" @click="view = v.id"
                        :aria-label="`${v.id} view`" :aria-pressed="view === v.id"
                        class="flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-[10px] uppercase tracking-micro transition-colors"
                        :class="view === v.id ? 'bg-ink text-bg' : 'text-g400 hover:text-ink'">
                        <span class="[&_svg]:h-3.5 [&_svg]:w-3.5" v-html="v.icon"></span>
                        <span class="hidden sm:block">{{ v.id }}</span>
                    </button>
                </div>
            </div>

            <!-- LIST (grid) view -->
            <div v-if="view === 'list'" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                <article v-for="(project, index) in projects" :key="project.id"
                    class="group rounded-card border border-g200 bg-g50 p-3 shadow-soft transition-all duration-[350ms] ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:shadow-soft-lg">
                    <div class="relative overflow-hidden rounded-md2 border border-g200 bg-bg" style="aspect-ratio: 16/10;">
                        <img :src="project.image" alt="" aria-hidden="true"
                            class="absolute inset-0 h-full w-full scale-110 object-cover opacity-60 blur-2xl" />
                        <img :src="project.image" :alt="project.title"
                            class="relative h-full w-full object-contain transition-transform duration-500 group-hover:scale-[1.04]" />
                    </div>
                    <div class="px-1 pt-4 pb-1">
                        <div class="flex items-center gap-3 mb-3">
                            <span class="font-mono text-[10px] text-g400">{{ String(index + 1).padStart(2, '0') }}</span>
                            <span class="h-px flex-1 bg-g200"></span>
                            <span v-if="project.award"
                                class="inline-flex items-center gap-1 rounded-full bg-ink px-2 py-0.5 font-mono text-[9px] uppercase tracking-micro text-bg">
                                <span>‹</span>{{ project.award }}<span>›</span>
                            </span>
                        </div>
                        <h3 class="text-lg font-semibold tracking-tight text-ink">{{ project.title }}</h3>
                        <p class="mt-2 text-[13px] leading-relaxed text-g500">{{ project.description }}</p>
                    </div>
                </article>
            </div>

            <!-- CARD (deck) view -->
            <div v-else data-swipe-sound @keydown.left.prevent="prev" @keydown.right.prevent="next">
                <div class="mb-4 flex items-center justify-between">
                    <span class="font-mono text-[10px] uppercase tracking-micro text-g400">Swipe or tap a card</span>
                    <span class="font-mono text-[10px] uppercase tracking-micro text-g400">
                        {{ String(active + 1).padStart(2, '0') }} / {{ String(projects.length).padStart(2, '0') }}
                    </span>
                </div>

                <div ref="deck" class="deck relative isolate mx-auto h-[420px] select-none sm:h-[460px]"
                    role="group" aria-label="Project cards" @pointermove="moveCard"
                    @pointerup="releaseCard" @pointercancel="cancelDrag()" @lostpointercapture="cancelDrag()">
                    <div v-for="(project, index) in projects" :key="project.id"
                        class="deck-card absolute left-1/2 top-1/2 w-[270px] sm:w-[320px] md:w-[360px] cursor-pointer overflow-hidden rounded-card border border-g200 bg-bg shadow-soft"
                        :style="cardStyle(index)" @pointerdown="startDrag($event, index)" @dragstart.prevent
                        @click="onCardClick($event, index)" @keydown.enter.prevent="next" @keydown.space.prevent="next"
                        role="button" :aria-label="project.title" :aria-hidden="index !== active" :tabindex="index === active ? 0 : -1">
                        <div class="relative overflow-hidden border-b border-g200 bg-g50" style="aspect-ratio: 16/10;">
                            <img :src="project.image" alt="" aria-hidden="true"
                                class="absolute inset-0 h-full w-full scale-110 object-cover opacity-60 blur-2xl" />
                            <img :src="project.image" :alt="project.title" class="relative h-full w-full object-contain" />
                        </div>
                        <div class="p-5">
                            <span v-if="project.award"
                                class="inline-flex items-center gap-1 rounded-full bg-ink px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-micro text-bg">
                                <span>‹</span>{{ project.award }}<span>›</span>
                            </span>
                            <h3 class="text-lg font-semibold tracking-tight text-ink"
                                :class="{ 'mt-3': project.award }">{{ project.title }}</h3>
                            <p class="mt-2 text-[13px] leading-relaxed text-g500 line-clamp-3">{{ project.description }}</p>
                        </div>
                    </div>
                </div>

                <div class="mt-2 flex items-center justify-center gap-6">
                    <button type="button" aria-label="Previous" @click="prev" :disabled="active === 0"
                        class="flex h-9 w-9 items-center justify-center rounded-full border border-g200 text-g500 transition-colors hover:border-g300 hover:text-ink">←</button>
                    <div class="flex items-center gap-2">
                        <button v-for="(p, i) in projects" :key="p.id" type="button" :aria-label="`Go to ${p.title}`"
                            @click="activate(i)" class="h-1.5 rounded-full transition-all duration-300"
                            :class="i === active ? 'w-5 bg-ink' : 'w-1.5 bg-g300 hover:bg-g400'"></button>
                    </div>
                    <button type="button" aria-label="Next" @click="next" :disabled="active === projects.length - 1"
                        class="flex h-9 w-9 items-center justify-center rounded-full border border-g200 text-g500 transition-colors hover:border-g300 hover:text-ink">→</button>
                </div>
            </div>
        </div>
    </section>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';

const sectionRef = ref(null);
const visible = ref(false);
const view = ref('card');
const active = ref(0);
const deck = ref(null);
const { playSwipe } = useInterfaceSounds();

const listIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="7" height="7" rx="1"/><rect x="14" y="4" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>';
const cardIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="4" width="10" height="16" rx="2"/><path d="M4 7v10M20 7v10"/></svg>';

const views = [
    { id: 'list', icon: listIcon },
    { id: 'card', icon: cardIcon },
];

const projects = [
    { id: 1, title: 'Goodstart International', description: 'A landing page website study-abroad consultancy business based in Davao City.', image: '/goodstart.png' },
    { id: 2, title: 'Laagan Gear Rental', description: 'A landing page for an outdoor and hiking gear rental business based in Davao City.', image: '/laagan-gear-rental.jpg' },
    { id: 3, title: 'Home Meals by Raf & Nika', description: 'A homey landing page for a Panabo City catering business.', image: '/homemeals.png' },
    { id: 4, title: 'Flexperience', description: 'My capstone project. A unified fitness platform connecting gym owners, trainers, and members, built to make managing workouts and clients feel effortless.', award: 'Best Capstone of the Year', image: '/flexperience.png' },
    { id: 5, title: 'Chade Inanag', description: 'A warm, appetite-stirring landing page for a beloved restaurant in Valencia, Bukidnon, built to make every visitor crave a seat at the table.', image: '/chadeinanag.jpg' },
    { id: 6, title: 'GAB Matcha Bar', description: 'A calm, earthy landing page for a matcha bar in Valencia, Bukidnon, designed to feel as smooth and grounded as the drinks they serve.', image: '/gabmatcha.jpg' },
    { id: 7, title: 'DC Cakes', description: 'A sweet, playful landing page for a cake shop in Bukidnon. Colorful, cheerful, and ready to turn browsers into buyers.', image: '/dccakes.jpg' },
    { id: 8, title: 'Uni Lux', description: 'A bold, elegant landing page for a Metro Manila luxury bag brand. Minimal, refined, and built to elevate the product.', image: '/unilux.jpg' },
    { id: 9, title: 'XNY Events & Food Services', description: 'A vibrant landing page for a Davao events and catering business, designed to turn special days into unforgettable ones.', image: '/xny.jpg' },
    { id: 10, title: 'Obiyen', description: 'Obiyen brings together essential business tools in one platform. Manage cookies, monitor SEO rankings, analyze websites and track performance across your digital channels - all from your mobile device.', image: '/obiyen.webp' },
];

function cardStyle(index) {
    const offset = index - active.value;
    const position = Math.max(-4, Math.min(4, offset));
    const depth = Math.abs(position);
    return {
        transform: `translate(-50%, -50%) translate(${position * 15}%, ${depth * 14}px) rotate(${position * 6}deg) scale(${depth ? 1 - depth * .06 : 1.04})`,
        opacity: [1, .9, .72, .55, 0][depth],
        zIndex: 50 - depth,
        pointerEvents: depth === 4 ? 'none' : 'auto',
    };
}

let flight;
let drag;
let dragged = false;

function activate(index) {
    if (index === active.value || index < 0 || index >= projects.length) return;
    const outgoing = deck.value.children[active.value];
    const incoming = deck.value.children[index];
    const direction = Math.sign(active.value - index);
    const start = drag?.distance ?? 0;
    cancelDrag(false);
    // Retarget a card still in flight from its current position on rapid navigation.
    if (flight?.playState === 'running') {
        const departing = flight.effect.target;
        const position = getComputedStyle(departing).translate;
        flight.cancel();
        if (position !== 'none') settleCard(departing, position);
    }
    active.value = index;
    playSwipe();
    if (deck.value.contains(document.activeElement)) incoming.focus({ preventScroll: true });

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    // Hold the departing card above its neighbor until the cards are furthest apart.
    const reach = outgoing.offsetWidth * .58;
    const apex = `${direction * reach}px -12px`;
    flight = outgoing.animate([
        { translate: `${start}px 0px`, zIndex: 51, easing: 'cubic-bezier(.22,.65,.35,1)' },
        { translate: apex, zIndex: 51, offset: .38 },
        { translate: apex, zIndex: 49, offset: .39, easing: 'cubic-bezier(.22,.75,.25,1)' },
        { translate: '0px 0px', zIndex: 49 },
    ], { duration: 520 });
}

function startDrag(event, index) {
    if (!event.isPrimary || event.button !== 0) return;
    dragged = false;
    if (index !== active.value) return;
    const card = event.currentTarget;
    card.setPointerCapture(event.pointerId);
    drag = { card, id: event.pointerId, x: event.clientX, distance: 0 };
}

function moveCard(event) {
    if (drag?.id !== event.pointerId) return;
    const delta = event.clientX - drag.x;
    if (!dragged && Math.abs(delta) < 7) return;
    dragged = true;
    const atEdge = delta > 0 ? active.value === 0 : active.value === projects.length - 1;
    const limit = drag.card.offsetWidth * .44;
    drag.distance = Math.max(-limit, Math.min(limit, atEdge ? delta * .2 : delta));
    drag.card.style.translate = `${drag.distance}px 0`;
}

function settleCard(card, translate) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    card.animate([{ translate }, { translate: '0px 0px' }], {
        duration: 220, easing: 'cubic-bezier(.2,.8,.25,1)',
    });
}

function cancelDrag(settle = true) {
    if (!drag) return;
    if (settle && drag.distance) settleCard(drag.card, `${drag.distance}px 0px`);
    drag.card.style.translate = '';
    drag = null;
}

function releaseCard(event) {
    if (drag?.id !== event.pointerId) return;
    if (Math.abs(drag.distance) >= 40) activate(active.value - Math.sign(drag.distance));
    cancelDrag();
}

function onCardClick(event, index) {
    if (dragged && event.detail) return;
    activate(index === active.value ? index + 1 : index);
}

const next = () => activate(active.value + 1);
const prev = () => activate(active.value - 1);

const handleScroll = () => {
    if (!sectionRef.value) return;
    if (sectionRef.value.getBoundingClientRect().top < window.innerHeight * 0.85) visible.value = true;
};

onMounted(() => {
    window.addEventListener('scroll', handleScroll);
    handleScroll();
});
onUnmounted(() => window.removeEventListener('scroll', handleScroll));
</script>

<style scoped>
.deck {
    touch-action: pan-y pinch-zoom;
    clip-path: inset(-24px -16px);
}

.deck-card {
    transition: transform 520ms cubic-bezier(.25, .8, .25, 1),
        opacity 360ms ease, box-shadow 240ms ease;
}

.deck-card[aria-hidden="false"] {
    box-shadow: 0 14px 30px -16px rgb(0 0 0 / .25);
}

@media (hover: hover) {
    .deck-card[aria-hidden="false"]:hover {
        box-shadow: 0 20px 36px -16px rgb(0 0 0 / .32);
    }
}

button:disabled {
    opacity: .4;
    cursor: default;
}

@media (prefers-reduced-motion: reduce) {
    .deck-card, button { transition: none; }
}
</style>
