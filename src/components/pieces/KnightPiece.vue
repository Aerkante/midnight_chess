<template>
  <img :src="pieceImage" :alt="`${color} knight`" class="chess-piece" :class="color" />
</template>

<script setup lang="ts">
import { computed } from 'vue';

interface Props {
  color: 'white' | 'black';
}

const props = defineProps<Props>();

const pieceImage = computed(() => {
  return new URL(`../../assets/pieces/${props.color}-knight.png`, import.meta.url).href;
});
</script>

<style lang="scss" scoped>
.chess-piece {
  width: 100%;
  height: 100%;
  object-fit: contain;
  transition: all 0.2s ease;
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.3));

  &.white {
    filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.3));
  }

  &.black {
    filter: drop-shadow(0 2px 4px rgba(255, 255, 255, 0.2));
  }

  &:hover {
    transform: scale(1.05);
    filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.4));
  }
}

// Responsive design
@media (max-width: 768px) {
  .chess-piece {
    width: 90%;
    height: 90%;
  }
}
</style>
