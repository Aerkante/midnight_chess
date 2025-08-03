<template>
  <q-page class="row items-center justify-evenly">
    <div class="full-width">
      <div class="q-mx-auto flex justify-center">
        <q-btn color="primary" icon="mdi-play" label="Start" @click="onStartBtn" />
      </div>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';

const router = useRouter();
const onStartBtn = () => {
  void router.push('/game');
};
</script>
