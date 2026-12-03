<script setup lang="ts">
import {computed} from 'vue'
import {trackSketch} from '../domain/track-export.mjs'
const props=defineProps<{track:any}>()
const sketch=computed(()=>trackSketch(props.track))
</script>
<template><div class="track-map"><svg v-if="sketch.start" viewBox="0 0 320 200" role="img" aria-label="Esquema offline do trajeto registrado, norte acima"><defs><pattern id="track-grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="currentColor" opacity=".12"/></pattern></defs><rect width="320" height="200" fill="url(#track-grid)"/><polyline v-for="(path,i) in sketch.paths" :key="i" :points="path" stroke="#16a34a" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round" fill="none"/><circle :cx="sketch.start.x" :cy="sketch.start.y" r="4" fill="#2563eb" stroke="white"/><circle :cx="sketch.end.x" :cy="sketch.end.y" r="4" fill="#dc2626" stroke="white"/><text x="307" y="18" text-anchor="end" font-size="10" fill="currentColor">↑ N</text></svg><p v-else>Nenhum ponto registrado.</p><small>Azul: início · Vermelho: último ponto. Esquema local, sem ruas, relevo ou navegação. Pausas não são conectadas.</small></div></template>
