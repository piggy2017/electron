<template>
  <div class="detail">
    <h1>detail页面中查看count:{{ count }}</h1>
    <p>This is the detail page.</p>
  </div>
</template>
<script setup lang="ts">
import { storeToRefs } from 'pinia';
import { useStore } from '@store';
const myStore = useStore();
const { count } = storeToRefs(myStore);
</script>

<style scoped></style>
