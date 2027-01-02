<template>
    <section class="relative overflow-hidden px-4 md:px-6 pt-10 lg:pt-24 pb-16 md:pb-20">
        <div class="relative mx-auto max-w-4xl min-h-[78vh] md:min-h-[88vh] flex flex-col justify-center">
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">

                <!-- Left: identity -->
                <div class="lg:col-span-7">
                    <h1 class="reveal hero-name text-ink"
                        :class="{ in: shown }" style="animation-delay: 50ms">
                        Jonhyl<br />Balsamo
                    </h1>

                    <p class="reveal mt-5 font-montserrat text-lg md:text-xl font-normal tracking-wide text-ink"
                        :class="{ in: shown }" style="animation-delay: 120ms">
                        Software Engineer &amp; AI Developer
                    </p>

                    <p class="reveal mt-8 max-w-md font-montserrat text-base leading-[1.7] text-g500"
                        :class="{ in: shown }" style="animation-delay: 190ms">
                        I build end-to-end SaaS platforms and AI-powered applications.
                    </p>

                    <div class="reveal mt-10 flex flex-wrap items-center gap-6" :class="{ in: shown }"
                        style="animation-delay: 260ms">
                        <!-- inverted chips — the loud pair -->
                        <div class="flex items-center gap-3">
                            <button type="button" @click="contactOpen = true"
                                class="inline-flex items-center rounded-input bg-ink px-4 py-2.5 font-mono text-xs text-bg transition-opacity hover:opacity-80">
                                Schedule a call
                            </button>

                            <button type="button" @click="resumeOpen = true"
                                class="inline-flex items-center rounded-input bg-ink px-4 py-2.5 font-mono text-xs text-bg transition-opacity hover:opacity-80">
                                View resume
                            </button>
                        </div>

                        <div class="flex items-center gap-4">
                            <span class="font-mono text-[10px] uppercase tracking-micro text-g400">socials</span>
                            <a v-for="s in socials" :key="s.name" :href="s.url" :aria-label="s.name" target="_blank"
                                rel="noopener noreferrer" class="text-g500 transition-colors hover:text-ink">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                                    <path :d="s.path" />
                                </svg>
                            </a>
                        </div>
                    </div>
                </div>

                <!-- Right: portrait dissolving into halftone -->
                <div class="reveal lg:col-span-5 relative flex justify-center lg:justify-end"
                    :class="{ in: shown }" style="animation-delay: 200ms">
                    <div class="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <div class="h-[360px] w-[360px] lg:h-[440px] lg:w-[440px] grid-radial"></div>
                    </div>
                    <img src="/hero-portrait.png" alt="Jonhyl Balsamo"
                        class="relative z-10 h-auto w-full max-w-[420px] object-contain" />
                </div>
            </div>
        </div>

        <ResumeModal :open="resumeOpen" @close="resumeOpen = false" />
        <ContactModal :open="contactOpen" @close="contactOpen = false" />
    </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { socials } from '~/utils/bia-social'

const shown = ref(false)
const resumeOpen = ref(false)
const contactOpen = ref(false)

onMounted(() => {
    requestAnimationFrame(() => { shown.value = true })
})
</script>

<style scoped>
.hero-name {
    font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
    font-size: clamp(3rem, 18vw, 5.5rem);
    font-weight: 700;
    line-height: 0.84;
    letter-spacing: -0.065em;
    text-transform: uppercase;
}
</style>
