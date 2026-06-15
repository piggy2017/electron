import { defineStore } from 'pinia';
import { ref } from 'vue';

export const useStore = defineStore(
  'storeId',
  () => {
    const count = ref<number>(200);
    return {
      count
    };
  },
  {
    persist: {
      storage: localStorage,
      pick: ['count']
    }
  }
);
