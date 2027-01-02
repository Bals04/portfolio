<template>
    <canvas ref="surface" class="drive" tabindex="0" role="application"
        :aria-label="`Drive ${shell}. Drag sideways to turn or vertically to drive. Use the arrow keys, Enter to spin and Home to reset.`"
        title="Drag to drive · Tap to spin" />
</template>

<script setup lang="ts">
import type { createDrive } from '~/lib/bia-drive'
import type { BiaLook } from '~/utils/bia-look'

const props = defineProps<{ panel: HTMLElement, shell: BiaLook['shell'], color: string }>()
const emit = defineEmits<{ unavailable: [] }>()
const surface = ref<HTMLCanvasElement>()
let drive: ReturnType<typeof createDrive> | undefined
let visibility: IntersectionObserver
let dialogs: MutationObserver
let loading = false
let visible = false

async function sync() {
    const canvas = surface.value
    const active = visible && !document.hidden && !props.panel.querySelector('dialog[open]')
    if (!canvas || loading) return
    if (drive) {
        drive.setActive(active)
        return
    }
    if (!active) return
    loading = true
    try {
        const { createDrive } = await import('~/lib/bia-drive')
        if (!surface.value) return
        drive = createDrive(canvas, props.panel, props.shell, props.color)
    } catch {
        // Leave the animated shell in place on devices without WebGL 2.
        emit('unavailable')
    } finally {
        loading = false
    }
    if (drive) sync()
}
onMounted(() => {
    visibility = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting
        sync()
    })
    visibility.observe(surface.value!)
    dialogs = new MutationObserver(sync)
    dialogs.observe(props.panel, { attributes: true, subtree: true, attributeFilter: ['open'] })
    document.addEventListener('visibilitychange', sync)
})
watch(() => props.color, value => drive?.setColor(value))
watch(() => props.shell, value => drive?.setShell(value))
onBeforeUnmount(() => {
    visibility.disconnect()
    dialogs.disconnect()
    document.removeEventListener('visibilitychange', sync)
    drive?.dispose()
})
</script>

<style scoped>
.drive {
    position: absolute;
    top: 0;
    left: 50%;
    transform: translateX(-50%);
    width: 100%;
    height: 100%;
    touch-action: none;
    cursor: grab;
    outline-offset: -2px;
    border-radius: 14px;
}
.drive:active { cursor: grabbing; }
.drive:focus-visible { outline: 2px dashed var(--led); }
</style>
