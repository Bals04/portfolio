<template>
    <button type="button" aria-haspopup="dialog" @click="openChat"
        class="launcher fixed bottom-20 right-4 z-[55] flex h-12 items-center gap-2 rounded-full border border-g300 bg-bg pl-2 pr-4 font-mono text-xs text-ink shadow-soft-lg md:bottom-6 md:right-6">
        <BiaSprite :look="look" />
        Ask BIA
    </button>

    <dialog ref="chat" aria-label="Chat with BIA" @close="releaseViewport" @click.self="chat?.close()"
        class="bia-chat bg-bg text-ink">
        <div class="flex h-full flex-col">
            <header class="flex shrink-0 items-center gap-3 border-b border-g200 px-4 py-2">
                <BiaSprite v-if="started" :look="look" :speaking="!!typing" />
                <h2 class="min-w-0 flex-1">
                    <span class="block text-sm font-semibold">BIA</span>
                    <span class="block text-xs text-g600">Bals Intelligent Assistant</span>
                </h2>
                <BiaCustomizer v-model="look" />
                <button type="button" aria-label="Close chat" autofocus @click="chat?.close()"
                    class="grid h-11 w-11 shrink-0 place-items-center rounded-full hover:bg-g100 [&_svg]:h-5 [&_svg]:w-5"
                    v-html="closeIcon"></button>
            </header>

            <div ref="scroller" class="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-7"
                :class="{ welcome: !started }">
                <template v-if="!started">
                    <div class="habitat">
                        <BiaSprite class="mascot" :track="chat" :look="look" />
                    </div>
                    <div class="mb-auto shrink-0 text-center">
                        <h3 class="mt-3 font-pixel text-3xl tracking-tight">Hi, I’m BIA!</h3>
                        <p class="mb-5 mt-2 text-sm text-g600">Ask me about Jonhyl’s work.</p>
                    </div>
                </template>

                <div v-if="started" role="log" aria-label="Conversation" class="space-y-5 [overflow-wrap:anywhere]">
                    <div v-for="(m, i) in messages" :key="i">
                        <p v-if="m.role === 'user'"
                            class="ml-auto w-fit max-w-[88%] whitespace-pre-wrap rounded-2xl rounded-br-sm bg-ink px-4 py-3 text-sm text-bg">{{ m.content }}</p>
                        <div v-else>
                            <p v-if="m.content" class="whitespace-pre-wrap text-[15px] leading-relaxed">{{ m.content }}</p>
                            <ul v-if="m.profiles?.length" class="mt-3 grid list-none gap-2" aria-label="Jonhyl’s profiles">
                                <li v-for="profile in m.profiles" :key="profile.url">
                                    <a :href="profile.url" :title="profile.url" target="_blank" rel="noopener noreferrer"
                                        class="flex min-h-14 items-center gap-3 rounded-xl border border-g200 px-3 py-2 hover:border-g400 hover:bg-g50">
                                        <svg class="h-5 w-5 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                                            <path :d="profile.path" />
                                        </svg>
                                        <span class="min-w-0 flex-1">
                                            <span class="block text-sm font-semibold">{{ profile.name }}</span>
                                            <span class="block text-xs text-g600">{{ profile.handle }}</span>
                                        </span>
                                        <svg width="18" height="18" viewBox="0 0 24 24" class="text-g600" fill="none"
                                            stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                            <path d="M5 19 19 5M7 5h12v12"/>
                                        </svg>
                                        <span class="sr-only">Opens in a new tab</span>
                                    </a>
                                </li>
                            </ul>
                            <div v-if="m.images?.length" class="mt-5 grid gap-3 sm:grid-cols-2">
                                <figure v-for="projectImage in m.images" :key="projectImage.src"
                                    class="overflow-hidden rounded-sm2 border border-g200 bg-g50 shadow-soft">
                                    <img :src="projectImage.src" :alt="projectImage.alt"
                                        class="aspect-[16/9] w-full object-cover object-top" loading="lazy" />
                                    <figcaption
                                        class="border-t border-g200 px-3 py-2 font-mono text-[9px] uppercase tracking-micro text-g500">
                                        {{ projectImage.label }}
                                    </figcaption>
                                </figure>
                            </div>

                            <div v-if="m.badge" class="mt-4 flex items-center gap-3">
                                <div
                                    class="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-sm2 border border-g200 bg-white">
                                    <img :src="m.badge.logo" alt="" class="h-full w-full object-contain p-1"
                                        loading="lazy" />
                                </div>
                                <span class="font-mono text-[10px] uppercase tracking-micro text-g500">
                                    {{ m.badge.label }}
                                </span>
                            </div>

                            <div v-if="m.icons?.length" class="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2.5">
                                <img v-for="t in m.icons" :key="t.name" :src="t.icon" :alt="t.name" :title="t.name"
                                    class="h-5 w-5 object-contain opacity-80" :class="{ 'dark:invert': t.invertDark }"
                                    loading="lazy" width="20" height="20" />
                                <button type="button" @click="showFullStack"
                                    class="font-mono min-h-11 text-xs text-g600 transition-colors duration-200 hover:text-ink">
                                    and more ↗
                                </button>
                            </div>

                        </div>
                    </div>
                    <p v-if="typing" aria-hidden="true" class="typing whitespace-pre-wrap text-[15px] leading-relaxed">{{ typing }}</p>
                    <div v-else-if="pending" class="flex items-center gap-3 py-2 text-sm text-g600">
                        <BiaSprite :look="look" thinking />
                        BIA is thinking…
                    </div>
                </div>
                <p v-if="error" role="alert" class="mt-4 text-sm text-g600">{{ error }}</p>

                <div v-if="!started || choosing" ref="questions" class="grid shrink-0 gap-2" :class="{ 'mt-5': started }">
                    <button v-for="item in CANNED_EXCHANGES" :key="item.q" type="button" @click="askCanned(item)"
                        class="flex min-h-12 items-center justify-between gap-2 rounded-xl border border-g200 bg-bg px-4 py-2 text-left text-sm transition-colors hover:border-g400 hover:bg-g50 active:bg-g100">
                        {{ item.q }} <span aria-hidden="true" class="text-lg text-g500">↗</span>
                    </button>
                </div>
            </div>

            <form @submit.prevent="send" class="composer shrink-0 border-t border-g200 bg-bg px-4 pt-3">
                <div class="flex items-center gap-2 rounded-2xl border border-g300 bg-g50 p-1 focus-within:border-g600">
                    <button v-if="started" type="button" :disabled="pending" :aria-expanded="choosing"
                        aria-label="Suggested questions" title="Suggested questions" @click="toggleQuestions"
                        class="grid h-11 w-11 shrink-0 place-items-center rounded-xl font-mono text-lg hover:bg-g200 disabled:opacity-40"
                        :class="{ 'bg-g200': choosing }">{{ choosing ? '×' : '?' }}</button>
                    <input ref="input" v-model="draft" type="text" :maxlength="MAX_LENGTH" :readonly="pending" enterkeyhint="send"
                        placeholder="Ask about Jonhyl…" aria-label="Your question" @focus="choosing = false"
                        class="h-11 min-w-0 flex-1 bg-transparent pl-2 text-base placeholder:text-g500 focus:outline-none" />
                    <button type="submit" :disabled="pending || !draft.trim()" aria-label="Send"
                        class="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-ink text-bg disabled:opacity-40 [&_svg]:h-5 [&_svg]:w-5"
                        v-html="sendIcon"></button>
                </div>
                <p class="mt-2 text-center text-xs text-g500">BIA can make mistakes.</p>
            </form>
        </div>
    </dialog>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue'
import { classic, readBiaLook } from '~/utils/bia-look'
import { profilesInReply, socialAnswer, type SocialProfile } from '~/utils/bia-social'
import { CANNED_EXCHANGES, type Badge, type CannedExchange, type CannedImage, type TechIcon } from '~/utils/bia-canned'

interface Message {
    role: 'user' | 'assistant'
    content: string
    // The API receives text only. Icons and link destinations stay local.
    profiles?: SocialProfile[]
    icons?: TechIcon[]
    badge?: Badge
    images?: CannedImage[]
}

/** Keep in sync with MAX_MESSAGE_LENGTH in server/api/chat.post.ts. */
const MAX_LENGTH = 500
const SUGGESTION_DELAY_MS = 2500
let replyTimer: ReturnType<typeof setTimeout> | undefined

const look = ref(classic)
onMounted(() => { look.value = readBiaLook() })
const chat = ref<HTMLDialogElement | null>(null)
const choosing = ref(false)
const questions = ref<HTMLElement | null>(null)
const draft = ref('')
const pending = ref(false)
const typing = ref('')
let typingFrame = 0
const error = ref('')
const messages = ref<Message[]>([])
const scroller = ref<HTMLElement | null>(null)
const input = ref<HTMLInputElement | null>(null)


const started = computed(() => messages.value.length > 0 || !!error.value)
const closeIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>'
const sendIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h15M13 6l6 6-6 6"/></svg>'


function resizeChat() {
    const viewport = window.visualViewport
    if (!chat.value || !viewport) return
    chat.value.style.setProperty('--visible-height', viewport.height + 'px')
    chat.value.style.setProperty('--visible-top', viewport.offsetTop + 'px')
}

function openChat() {
    resizeChat()
    chat.value?.showModal()
    window.visualViewport?.addEventListener('resize', resizeChat)
    window.visualViewport?.addEventListener('scroll', resizeChat)
    if (started.value) scrollToBottom()
    else if (scroller.value) scroller.value.scrollTop = 0
}

function releaseViewport() {
    window.visualViewport?.removeEventListener('resize', resizeChat)
    window.visualViewport?.removeEventListener('scroll', resizeChat)
}

onUnmounted(() => {
    clearTimeout(replyTimer)
    cancelAnimationFrame(typingFrame)
    releaseViewport()
})

function showFullStack() {
    chat.value?.close()
    document.getElementById('stack')?.scrollIntoView({
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    })
}

function scrollToBottom() {
    if (scroller.value) scroller.value.scrollTop = scroller.value.scrollHeight
}

async function toggleQuestions() {
    choosing.value = !choosing.value
    await nextTick()
    scrollToBottom()
    questions.value?.querySelector('button')?.focus()
}

function askCanned(item: CannedExchange) {
    if (pending.value) return
    choosing.value = false
    error.value = ''
    messages.value.push({ role: 'user', content: item.q })
    pending.value = true
    nextTick(scrollToBottom)

    replyTimer = setTimeout(() => {
        presentAnswer({
            role: 'assistant', content: item.a, icons: item.icons, badge: item.badge, images: item.images,
        })
    }, SUGGESTION_DELAY_MS)
}

function presentAnswer(answer: Message) {
    const words = answer.content.match(/\s*\S+\s*/g) ?? []
    const start = performance.now()
    const interval = Math.min(48, 4500 / Math.max(1, words.length))
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let shown = 0

    function advance() {
        const count = Math.floor((performance.now() - start) / interval) + 1
        const done = count >= words.length || reducedMotion.matches || !chat.value?.open
        if (!done) typingFrame = requestAnimationFrame(advance)
        if (!done && count === shown) return

        const panel = scroller.value
        const follow = panel && panel.scrollHeight - panel.scrollTop - panel.clientHeight < 32
        if (done) {
            // Commit once so screen readers announce the complete answer.
            messages.value.push(answer)
            typing.value = ''
            pending.value = false
        } else {
            typing.value += words.slice(shown, count).join('')
            shown = count
        }
        nextTick(() => {
            if (follow && done) {
                scroller.value?.querySelector('[role="log"]')?.lastElementChild?.scrollIntoView({ block: 'nearest' })
            } else if (follow) scrollToBottom()
            if (done && chat.value?.open && !chat.value.querySelector('dialog[open]') && window.matchMedia('(pointer: fine)').matches) {
                input.value?.focus({ preventScroll: true })
            }
        })
    }
    advance()
}

async function send() {
    const text = draft.value.trim()
    if (!text || pending.value) return

    choosing.value = false
    error.value = ''
    draft.value = ''
    messages.value.push({ role: 'user', content: text })
    pending.value = true
    input.value?.blur()
    await nextTick(scrollToBottom)

    const direct = socialAnswer(text)
    if (direct) {
        presentAnswer({ role: 'assistant', ...direct })
        return
    }

    try {
        const data = await $fetch<{ reply: string }>('/api/chat', {
            method: 'POST',
            body: { messages: messages.value.map(({ role, content, profiles }) => ({
                role, content: profiles?.length ? [content, ...profiles.map(p => p.name)].join('\n') : content,
            })) },
        })
        presentAnswer({ role: 'assistant', ...profilesInReply(data.reply) })
    } catch (err: any) {
        const status = err?.statusCode ?? err?.status ?? err?.response?.status
        const reason = err?.data?.message || err?.data?.statusMessage || 'Couldn’t send your question. Please try again.'
        if (status === 429) {
            presentAnswer({ role: 'assistant', content: reason })
        } else {
            error.value = reason
            messages.value.pop()
            draft.value = text
            pending.value = false
            await nextTick(scrollToBottom)
        }
    }
}
</script>

<style scoped>
.typing::after {
    content: '';
    display: inline-block;
    width: .45em;
    height: .45em;
    margin-left: .15em;
    vertical-align: middle;
    border-radius: 50%;
    background: currentColor;
}
:global(html:has(dialog.bia-chat[open])) { overflow: hidden; }

dialog {
    position: fixed;
    inset: var(--visible-top, 0px) 0 auto;
    width: 100%;
    max-width: none;
    height: var(--visible-height, 100dvh);
    max-height: none;
    margin: 0 auto;
    padding: env(safe-area-inset-top) 0 0;
    overflow: hidden;
}
dialog::backdrop {
    background: rgb(10 12 16 / .32);
    backdrop-filter: blur(6px);
}
.welcome {
    display: flex;
    flex-direction: column;
    background-image: linear-gradient(transparent, rgb(var(--bg)) 60%),
        radial-gradient(rgb(var(--dot) / .13) 1px, transparent 1px);
    background-size: auto, 14px 14px;
}
.habitat {
    display: flex;
    justify-content: center;
    margin-top: auto;
    flex: 0 1 154px;
    min-height: 88px;
}
.habitat .mascot { height: 100%; }
.launcher:is(:hover, :focus-visible) { --gaze: translate(12%, -12%) scaleY(1.12); --turn: 1; --pitch: -1; }
.launcher:has(+ dialog[open]),
.bia-chat:has(:modal) { --bia-play: paused; }
.composer { padding-bottom: max(12px, env(safe-area-inset-bottom)); }
button:focus-visible { outline: 2px solid rgb(var(--ink)); outline-offset: -3px; }
@media (min-width: 640px) and (min-height: 540px) {
    dialog {
        width: 460px;
        height: min(740px, var(--visible-height, 100dvh) - 48px);
        top: calc(var(--visible-top, 0px) + var(--visible-height, 100dvh) / 2);
        transform: translateY(-50%);
        border-radius: 24px;
        box-shadow: 0 16px 60px rgb(0 0 0 / .2);
    }
}
</style>
