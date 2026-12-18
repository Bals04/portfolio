<template>
    <span class="bot" :class="{ thinking }" aria-hidden="true">
        <span class="dots"></span>
        <span class="eyes"></span>
        <span class="mouth"></span>
    </span>
</template>

<script setup lang="ts">
defineProps<{ thinking?: boolean }>()
</script>

<style scoped>
.bot {
    position: relative;
    display: inline-block;
    flex: none;
    width: 28em;
    height: 24em;
    font-size: 1.5px;
    vertical-align: middle;
    color: rgb(var(--ink));
}

.dots {
    position: absolute;
    inset: 0 1em;
    border-radius: 48% 52% 45% 55% / 56% 58% 42% 44%;
    --pitch: clamp(3px, 1.35em, 6px);
    background: radial-gradient(circle, currentColor 46%, transparent 59%) center / var(--pitch) var(--pitch);
}

.eyes {
    position: absolute;
    inset: 31% 25% 33%;
    display: flex;
    justify-content: space-between;
}

.eyes::before,
.eyes::after {
    content: '';
    width: 27%;
    border-radius: 100% / 52%;
    background: rgb(var(--bg));
    box-shadow: 0 0 0 .35em rgb(var(--bg));
}

.mouth {
    position: absolute;
    top: 75%;
    left: 43%;
    width: 14%;
    height: 8%;
    border-radius: 0 0 50% 50% / 0 0 100% 100%;
    background: rgb(var(--bg));
}

.bot.thinking {
    font-size: 2.25px;
    margin-top: 22px;
}

.thinking::before,
.thinking::after {
    content: '?';
    position: absolute;
    bottom: calc(100% + 3px);
    font: bold 18px/1 'Geist Mono', monospace;
}

.thinking::before {
    right: 54%;
    transform: rotate(-16deg);
}

.thinking::after {
    left: 54%;
    bottom: calc(100% + 6px);
    font-size: 15px;
    transform: rotate(16deg);
}

.thinking .eyes { transform: translate(12%, -20%); }
.thinking .eyes::before { transform: translateY(10%) rotate(14deg) scaleY(.42); }
.thinking .eyes::after { transform: translateY(-8%) scaleY(.85); }

@media (prefers-reduced-motion: no-preference) {
    .dots { animation: breathe 5s ease-in-out infinite alternate; }
    .eyes { animation: glance 8s ease-in-out infinite; }
    .bot:not(.thinking) .eyes::before,
    .bot:not(.thinking) .eyes::after { animation: blink 5.6s ease-in-out infinite; }
    .thinking { animation: ponder 2.5s ease-in-out infinite; }
    .thinking .eyes { animation: search 2.5s ease-in-out infinite; }
    .thinking .eyes::before { animation: left-eye 2.5s ease-in-out infinite; }
    .thinking .eyes::after { animation: right-eye 2.5s ease-in-out infinite; }
}

@keyframes left-eye {
    0%, 38%, 100% { transform: translateY(10%) rotate(14deg) scaleY(.42); }
    48%, 80% { transform: translateY(-8%) scaleY(.85); }
    90% { transform: scaleY(.6); }
}

@keyframes right-eye {
    0%, 38%, 100% { transform: translateY(-8%) scaleY(.85); }
    48%, 80% { transform: translateY(10%) rotate(-14deg) scaleY(.42); }
    90% { transform: scaleY(.6); }
}

@keyframes ponder {
    0%, 100% { transform: none; }
    20%, 36% { transform: translateY(-3px) rotate(9deg); }
    60%, 76% { transform: translateY(-2px) rotate(-7deg); }
    91% { transform: translateY(2px) scaleY(.94); }
}

@keyframes search {
    0%, 100% { transform: none; }
    12%, 38% { transform: translate(16%, -26%); }
    44% { transform: scaleY(.12); }
    52%, 78% { transform: translate(-16%, -20%); }
}

@keyframes breathe {
    to {
        border-radius: 57% 43% 54% 46% / 48% 53% 47% 52%;
        transform: scale(.97, 1.03);
    }
}

@keyframes glance {
    0%, 22%, 43%, 72%, 94%, 100% { transform: translateX(0); }
    26%, 39% { transform: translate(11%, -4%); }
    76%, 90% { transform: translateX(-10%); }
}

@keyframes blink {
    0%, 33%, 36%, 85%, 88%, 100% { transform: scaleY(1); }
    34.5%, 86.5% { transform: scaleY(.12); }
}
</style>
