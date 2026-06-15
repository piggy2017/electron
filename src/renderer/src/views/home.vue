<template>
  <div class="list">
    <h1>Home</h1>
    <p>This is the home page.</p>
    <p>当前的count:{{ count }}</p>
    <button @click="count++">点击count+1</button>
    <el-button type="primary">Element-plus按钮</el-button>
    <br />
    <button @click="navigateToList">跳转到list页面</button>
    <button @click="login">点击调用登录接口</button>
    <p>渲染进程向主进程通信</p>
    <button @click="testInvoke('list')">发送消息-新打开列表页</button>
    <button @click="testInvoke('download')">下载任务</button>
  </div>
</template>
<script setup lang="ts">
import { useRouter } from 'vue-router';
import { storeToRefs } from 'pinia';
import { useStore } from '@store';
import { loginFunc } from '@api/login';
const myStore = useStore();
const { count } = storeToRefs(myStore);
const router = useRouter();

const navigateToList = () => {
  router.push('/list');
};

const login = async () => {
  // const res = await loginFunc({
  //   password: '2153212432',
  //   username: '423-709-42143',
  //   key: '123',
  //   captcha: '2f3j'
  // });
  // console.log('登录结果res:', res);
  router.push('/login');
};

const testInvoke = (name: string) => {
  // window.electron.ipcRenderer.invoke('名称')
  console.log('在渲染进程中发送消息');
  window.electron.ipcRenderer.invoke('funcName', {
    name
  });
};
</script>
