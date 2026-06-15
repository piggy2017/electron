<template>
  <div class="list" @mousedown="mousedown">
    <h1>List页面中查看count:{{ count }}</h1>
    <p>This is the list page.</p>
    <el-button type="primary" @click="openDetail">open-detail</el-button>
  </div>
</template>
<script setup lang="ts">
import { storeToRefs } from 'pinia';
import { useStore } from '@store';
import { ref } from 'vue';
const myStore = useStore();
const { count } = storeToRefs(myStore);

const isKeyDown = ref<boolean>(false);
const dinatesX = ref(0);
const dinatesY = ref(0);
const mousedown = (event) => {
  console.log('event:', event);
  isKeyDown.value = true;
  dinatesX.value = event.x;
  dinatesY.value = event.y;
  document.onmousemove = (ev) => {
    if (isKeyDown.value) {
      const x = ev.screenX - dinatesX.value;
      const y = ev.screenY - dinatesY.value;
      const data = {
        x,
        y
      };
      window.electron.ipcRenderer.invoke('customDrop', data);
    }
  };
  document.onmouseup = () => {
    isKeyDown.value = false;
  };
};

const openDetail = () => {
  const detailUrl = new URL(window.location.href);
  detailUrl.hash = '/detail';

  window.open(detailUrl.toString(), '_blank', 'width=800,height=600');
};
</script>

<style scoped></style>
