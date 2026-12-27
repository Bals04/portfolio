<template>
    <section id="experience" ref="sectionRef" class="px-4 md:px-6 py-14 md:py-20 border-t border-g200 overflow-x-clip">
        <div class="mx-auto max-w-4xl">

            <div class="reveal mb-12" :class="{ in: visible }">
                <p class="font-mono text-[10px] uppercase tracking-micro text-g400 mb-3">04 — experience</p>
                <h2 class="font-pixel text-4xl md:text-5xl text-ink">Career</h2>
            </div>

            <div class="relative md:pl-8">
                <!-- hairline rail -->
                <div class="hidden md:block absolute left-0 top-1 bottom-1 w-px bg-g200"></div>

                <div class="space-y-4 md:space-y-6">
                    <article v-for="(exp, index) in experiences" :key="exp.id"
                        class="reveal relative rounded-card border border-g200 bg-g50 p-5 md:p-6 shadow-soft"
                        :class="{ in: visible }" :style="{ animationDelay: (100 + index * 70) + 'ms' }">
                        <span class="hidden md:block absolute -left-8 top-7 h-2.5 w-2.5 -translate-x-1/2 rounded-full border-2 border-bg bg-ink"></span>
                        <header class="flex flex-wrap items-center gap-x-3 gap-y-2 sm:flex-nowrap">
                            <span class="h-10 w-10 shrink-0 rounded-sm2 border border-g200 bg-white p-1">
                                <img :src="exp.logo" alt="" class="h-full w-full"
                                    :class="exp.logo === aworkLogo ? 'rounded-full object-cover object-left' : 'object-contain'" />
                            </span>
                            <div class="min-w-0 flex-1">
                                <h3 class="text-lg md:text-xl font-semibold leading-tight tracking-tight text-ink">{{ exp.company }}</h3>
                                <p class="mt-1 text-sm font-medium leading-snug text-g600">{{ exp.title }}</p>
                            </div>
                            <span class="order-first flex w-full justify-end sm:order-last sm:w-auto sm:self-start">
                                <span class="rounded-full bg-white px-3 py-1 font-sans font-medium text-[11px] text-neutral-700 ring-1 ring-inset ring-neutral-200 sm:text-xs">
                                    {{ exp.date }}
                                </span>
                            </span>
                        </header>

                        <div v-if="exp.projects?.length" role="group" :aria-label="exp.company + ' projects'"
                            class="mt-5 flex flex-wrap items-center gap-2 border-t border-g200 pt-4">
                            <span class="w-full sm:w-auto sm:mr-1 font-mono text-[10px] uppercase tracking-micro text-g600">Projects</span>
                            <button v-for="project in exp.projects" :key="project.name" type="button"
                                :aria-pressed="selected[exp.id] === project.name"
                                :aria-controls="'experience-details-' + exp.id"
                                class="inline-flex min-h-9 items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                                :class="selected[exp.id] === project.name ? 'bg-ink text-bg border-ink' : 'text-g700 border-g300 hover:border-ink'"
                                @click="selected[exp.id] = project.name">
                                <img :src="project.logo" alt="" class="h-5 w-5 rounded-full bg-white object-contain"
                                    :class="project.logoClass ?? 'p-0.5'" />
                                {{ project.name }}
                            </button>
                        </div>

                        <div :id="'experience-details-' + exp.id" aria-live="polite">
                            <p class="mt-3 text-[13px] leading-relaxed text-g600">{{ details(exp).description }}</p>
                            <a v-if="details(exp).link" :href="details(exp).link" target="_blank" rel="noopener"
                                class="mt-2 inline-block font-mono text-[10px] uppercase tracking-micro text-g600 hover:text-ink">
                                {{ details(exp).link?.replace('https://', '') }} ↗
                            </a>
                        </div>
                        <div v-if="exp.technologies.length" class="mt-4 flex flex-wrap gap-2">
                            <span v-for="tech in exp.technologies" :key="tech.name"
                                class="inline-flex items-center gap-1.5 rounded-full border border-g300 px-2 py-0.5 font-mono text-[9px] uppercase tracking-micro text-g500">
                                <img :src="tech.icon" class="h-3 w-3" alt="" />
                                {{ tech.name }}
                            </span>
                        </div>
                    </article>
                </div>
            </div>
        </div>
    </section>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted } from 'vue'

interface Tech { name: string; icon: string }
interface Project { name: string; logo: string; logoClass?: string; description: string; link: string }
interface Experience {
    id: number
    company: string
    date: string
    title: string
    logo: string
    description: string
    link?: string
    technologies: Tech[]
    projects?: Project[]
}

const sectionRef = ref<HTMLElement | null>(null)
const visible = ref(false)

const currentMonthYear = new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' })

const awStack: Tech[] = [
    { name: 'Laravel', icon: 'https://upload.wikimedia.org/wikipedia/commons/9/9a/Laravel.svg' },
    { name: 'Nuxt.js', icon: 'https://upload.wikimedia.org/wikipedia/commons/a/ae/Nuxt_logo.svg' },
    { name: 'MySQL', icon: 'https://bgasparotto.com/wp-content/uploads/2015/05/mysql-logo.png' }
]

const aworkLogo = '/Logo-AWORK-GROUP.png'

const experiences: Experience[] = [
    {
        id: 1,
        date: `June 2025 - ${currentMonthYear}`,
        company: 'AWORK, Denmark',
        title: 'Full Stack Web Developer',
        logo: aworkLogo,
        description: '',
        technologies: awStack,
        projects: [
            {
                name: 'Obiyen',
                logo: '/obiyen-logo.png',
                link: 'https://obiyen.com',
                description: 'Fullstack developer on Obiyen, an EU-hosted, GDPR-focused business platform that bundles modular apps (cookie consent, SEO rank tracking, site audits, web analytics, PDF accessibility checks, document management, surveys and more) under one login. I build backend features and APIs and turn them into intuitive, user-friendly interfaces.'
            },
            {
                name: 'CitizenOne',
                logo: '/citizenone-logo.png',
                // icon is a circle on a navy square: clip to the circle so the white box shows around it
                logoClass: '[clip-path:circle(36%)]',
                link: 'https://citizenone.dk',
                description: 'Fullstack developer on CitizenOne, a Danish journal and booking system for social services and health practices. The platform covers care documentation, medicine management, staff scheduling, secure messaging and online booking. I develop features end to end, from backend logic and integrations to responsive, accessible interfaces.'
            }
        ]
    },
    // {
    //     id: 4,
    //     date: 'December 2025',
    //     tag: 'Part-time',
    //     title: 'UI/UX Developer — Caremed Healthcare Group, United Kingdom',
    //     logo: 'https://cdn.simpleicons.org/shopify/95BF47',
    //     description: 'Part-time role improving the overall UI/UX of an established Shopify website. Refined layouts, visual consistency, and user flows, and fixed UI issues across the storefront to deliver a cleaner, more usable shopping experience.',
    //     technologies: [
    //         { name: 'Shopify', icon: 'https://cdn.simpleicons.org/shopify/95BF47' },
    //         { name: 'Liquid', icon: 'https://cdn.simpleicons.org/shopify/95BF47' },
    //         { name: 'CSS3', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/css3/css3-original.svg' }
    //     ]
    // },
    {
        id: 2,
        date: 'January 2025 - June 2025',
        company: 'AWORK, Denmark',
        title: 'Front-End Web Developer Intern',
        logo: aworkLogo,
        description: 'Assisted in building and enhancing the CitizenOne website using NuxtJS, Laravel, and TypeScript. Collaborated closely with senior developers to implement new features, resolve bugs, and optimize overall web performance and user experience.',
        technologies: awStack
    },
    {
        id: 3,
        date: 'July 2025',
        company: 'STI College of Davao',
        title: 'BS Information Technology',
        logo: '/sti-logo.png',
        description: 'Graduated with a Bachelor of Science in Information Technology (BSIT), gaining strong foundational skills in software development, database systems, and modern web technologies. Awarded Best Capstone of the Year for outstanding capstone project excellence.',
        technologies: []
    }
]

const selected = reactive<Record<number, string | undefined>>(
    Object.fromEntries(experiences.map(exp => [exp.id, exp.projects?.[0]?.name]))
)

const details = (exp: Experience) =>
    exp.projects?.find(project => project.name === selected[exp.id]) ?? exp

const handleScroll = () => {
    if (!sectionRef.value) return
    if (sectionRef.value.getBoundingClientRect().top < window.innerHeight * 0.85) visible.value = true
}

onMounted(() => {
    window.addEventListener('scroll', handleScroll)
    handleScroll()
})
onUnmounted(() => window.removeEventListener('scroll', handleScroll))
</script>
