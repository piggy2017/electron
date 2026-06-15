<template>
  <main class="login-page">
    <section class="brand-panel">
      <div class="brand-copy">
        <h1>小鹿线</h1>
        <h2>客户关系管理系统</h2>
        <p>让业务在线更高效，加速企业数字化升级。</p>
      </div>

      <div class="scene" aria-hidden="true">
        <div class="scene-card"></div>
        <div class="scene-cube scene-cube-large">
          <span></span>
        </div>
        <div class="scene-cube scene-cube-small"></div>
        <div class="scene-bars">
          <span></span>
          <span></span>
          <span></span>
        </div>
        <div class="scene-chip scene-chip-a"></div>
        <div class="scene-chip scene-chip-b"></div>
        <div class="scene-avatar"></div>
        <div class="scene-node scene-node-a"></div>
        <div class="scene-node scene-node-b"></div>
        <div class="scene-node scene-node-c"></div>
      </div>

      <div class="copyright">© 小鹿线客户管理系统 1.0.11</div>
    </section>

    <section class="form-panel">
      <div class="window-actions">
        <el-button
          class="action-button action-button-dark"
          :icon="Moon"
          circle
          aria-label="切换主题"
        />
        <el-button class="action-button" :icon="Close" circle aria-label="关闭" />
      </div>

      <div class="login-card">
        <header class="login-header">
          <div class="logo-mark">
            <el-icon>
              <Management />
            </el-icon>
          </div>
          <h2>小鹿线客户管理系统</h2>
        </header>

        <el-tabs v-model="activeTab" class="login-tabs">
          <el-tab-pane label="账号登录" name="account"></el-tab-pane>
          <el-tab-pane label="手机号登录" name="phone"></el-tab-pane>
        </el-tabs>

        <template v-if="activeTab === 'account'">
          <el-form
            ref="loginFormRef"
            :model="loginForm"
            :rules="loginRules"
            class="login-form"
            hide-required-asterisk
            @submit.prevent
          >
            <el-form-item prop="username">
              <el-input
                v-model="loginForm.username"
                size="large"
                placeholder="用户名"
                :prefix-icon="User"
                clearable
              />
            </el-form-item>

            <el-form-item prop="password">
              <el-input
                v-model="loginForm.password"
                size="large"
                placeholder="请输入密码"
                :prefix-icon="Lock"
                show-password
              />
            </el-form-item>

            <el-form-item prop="captcha">
              <div class="captcha-row">
                <el-input
                  v-model="loginForm.captcha"
                  size="large"
                  placeholder="请输入验证码"
                  :prefix-icon="CircleCheck"
                  clearable
                />
                <button
                  class="captcha-button"
                  type="button"
                  aria-label="刷新验证码"
                  @click="loadCaptcha"
                >
                  <img v-if="captchaUrl" :src="captchaUrl" alt="图形验证码" />
                  <span v-else>{{ captchaLoading ? '加载中' : '刷新' }}</span>
                </button>
              </div>
            </el-form-item>

            <div class="form-options">
              <el-checkbox v-model="loginForm.remember">记住密码</el-checkbox>
              <el-button text>忘记密码?</el-button>
            </div>

            <el-button
              class="login-button"
              type="primary"
              size="large"
              :loading="loginLoading"
              @click="handleAccountLogin"
            >
              登录
            </el-button>
          </el-form>
        </template>

        <template v-else>
          <el-form
            ref="mobileFormRef"
            :model="mobileForm"
            :rules="mobileRules"
            class="login-form mobile-login-form"
            hide-required-asterisk
            @submit.prevent
          >
            <el-form-item prop="mobile">
              <div class="mobile-row">
                <div class="area-code">+86</div>
                <el-input
                  v-model="mobileForm.mobile"
                  size="large"
                  placeholder="手机号"
                  :prefix-icon="Cellphone"
                  clearable
                />
              </div>
            </el-form-item>

            <el-form-item prop="captcha">
              <div class="mobile-code-row">
                <el-input
                  v-model="mobileForm.captcha"
                  size="large"
                  placeholder="短信验证码"
                  :prefix-icon="Lock"
                  clearable
                />
                <el-button
                  class="mobile-code-button"
                  size="large"
                  :loading="mobileCodeLoading"
                  :disabled="mobileCodeDisabled"
                  @click="handleGetMobileCode"
                >
                  {{ mobileCodeText }}
                </el-button>
              </div>
            </el-form-item>

            <el-button
              class="login-button"
              type="primary"
              size="large"
              :loading="mobileLoginLoading"
              @click="handleMobileLogin"
            >
              登录
            </el-button>

            <div class="mobile-forgot">
              <el-button text>忘记密码?</el-button>
            </div>
          </el-form>
        </template>

        <div class="other-login">
          <div class="divider">
            <span></span>
            <strong>其他登录方式</strong>
            <span></span>
          </div>
          <el-button class="wechat-button" circle aria-label="微信登录">
            <el-icon>
              <ChatDotRound />
            </el-icon>
          </el-button>
        </div>
      </div>
    </section>
  </main>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue';
import type { FormInstance, FormRules } from 'element-plus';
import { ElMessage } from 'element-plus';
import {
  Cellphone,
  ChatDotRound,
  CircleCheck,
  Close,
  Lock,
  Management,
  Moon,
  User
} from '@element-plus/icons-vue';
import { captchaImage, getMobileCode, loginByMobile, loginFunc } from '@api/login';
import { encrypt } from '@utils/aes';

interface LoginForm {
  username: string;
  password: string;
  captcha: string;
  remember: boolean;
  key: string;
}

interface MobileForm {
  mobile: string;
  captcha: string;
}

const activeTab = ref<'account' | 'phone'>('account');
const loginFormRef = ref<FormInstance>();
const mobileFormRef = ref<FormInstance>();
const loginLoading = ref(false);
const mobileLoginLoading = ref(false);
const mobileCodeLoading = ref(false);
const mobileCodeSeconds = ref(0);
const captchaLoading = ref(false);
const captchaUrl = ref('');
let mobileCodeTimer: number | null = null;
const isKeyDown = ref<boolean>(false);
const dinatesX = ref(0);
const dinatesY = ref(0);

const loginForm = reactive<LoginForm>({
  username: '',
  password: '',
  captcha: '',
  remember: false,
  key: ''
});

const mobileForm = reactive<MobileForm>({
  mobile: '',
  captcha: ''
});

const loginRules: FormRules<LoginForm> = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
  captcha: [{ required: true, message: '请输入验证码', trigger: 'blur' }]
};

const mobileRules: FormRules<MobileForm> = {
  mobile: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ],
  captcha: [{ required: true, message: '请输入短信验证码', trigger: 'blur' }]
};

const mobileCodeText = computed(() => {
  return mobileCodeSeconds.value > 0 ? `${mobileCodeSeconds.value}s后重发` : '获取验证码';
});

const mobileCodeDisabled = computed(() => mobileCodeSeconds.value > 0);

type CaptchaPayload = ArrayBuffer | ArrayBufferView | Blob | string;

const getCaptchaPayload = (payload: unknown): CaptchaPayload | null => {
  if (payload instanceof ArrayBuffer || payload instanceof Blob || typeof payload === 'string') {
    return payload;
  }

  if (ArrayBuffer.isView(payload)) {
    return payload;
  }

  if (payload && typeof payload === 'object' && 'data' in payload) {
    return getCaptchaPayload((payload as { data: unknown }).data);
  }

  return null;
};

const blobToDataUrl = (blob: Blob) => {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
};

const loadCaptcha = async () => {
  captchaLoading.value = true;

  try {
    const key: string = new Date().getTime().toString();
    loginForm.key = key;
    const imageResponse = (await captchaImage({ key })) as unknown;
    const imagePayload = getCaptchaPayload(imageResponse);

    if (!imagePayload) {
      throw new Error('Invalid captcha response');
    }

    const blob =
      imagePayload instanceof Blob
        ? imagePayload
        : new Blob([imagePayload], { type: 'image/jpeg' });

    captchaUrl.value = await blobToDataUrl(blob);
  } catch (error) {
    console.error('获取图形验证码失败:', error);
    ElMessage.error('获取图形验证码失败');
  } finally {
    captchaLoading.value = false;
  }
};

/*
    默认账号:admin
    默认密码:abc123456
*/
const handleAccountLogin = async () => {
  const form = loginFormRef.value;
  if (!form) return;

  await form.validate(async (valid) => {
    if (!valid) return;

    loginLoading.value = true;

    console.log('登录信息:loginForm', loginForm);
    const res = await loginFunc({
      username: encrypt(loginForm.username),
      password: encrypt(loginForm.password),
      key: loginForm.key,
      captcha: loginForm.captcha
    });
    console.log('加密后的信息:', encrypt(loginForm.username), encrypt(loginForm.password));
    console.log('登录结果res:', res);
    if (res.code == '200') {
      ElMessage.success('登录信息校验通过');
    } else {
      ElMessage.error(res.msg);
    }
    loginLoading.value = false;
  });
};

const clearMobileCodeTimer = () => {
  if (!mobileCodeTimer) return;

  window.clearInterval(mobileCodeTimer);
  mobileCodeTimer = null;
};

const startMobileCodeCountdown = () => {
  clearMobileCodeTimer();
  mobileCodeSeconds.value = 60;

  mobileCodeTimer = window.setInterval(() => {
    mobileCodeSeconds.value -= 1;

    if (mobileCodeSeconds.value <= 0) {
      mobileCodeSeconds.value = 0;
      clearMobileCodeTimer();
    }
  }, 1000);
};

const handleGetMobileCode = async () => {
  const form = mobileFormRef.value;
  if (!form) return;

  await form.validateField('mobile', async (valid) => {
    if (!valid) return;

    mobileCodeLoading.value = true;

    try {
      const res = await getMobileCode({ mobile: mobileForm.mobile });

      if (res.code == '200') {
        ElMessage.success('验证码已发送');
        startMobileCodeCountdown();
      } else {
        ElMessage.error(res.msg || '获取验证码失败');
      }
    } catch (error) {
      console.error('获取手机验证码失败:', error);
      ElMessage.error('获取验证码失败');
    } finally {
      mobileCodeLoading.value = false;
    }
  });
};

const handleMobileLogin = async () => {
  const form = mobileFormRef.value;
  if (!form) return;

  await form.validate(async (valid) => {
    if (!valid) return;

    mobileLoginLoading.value = true;

    try {
      const res = await loginByMobile({
        mobile: mobileForm.mobile,
        captcha: mobileForm.captcha
      });

      if (res.code == '200') {
        ElMessage.success('登录成功');
      } else {
        ElMessage.error(res.msg || '登录失败');
      }
    } catch (error) {
      console.error('手机验证码登录失败:', error);
      ElMessage.error('登录失败');
    } finally {
      mobileLoginLoading.value = false;
    }
  });
};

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

onMounted(() => {
  loadCaptcha();
});

onBeforeUnmount(() => {
  clearMobileCodeTimer();
});
</script>

<style scoped>
.login-page {
  position: fixed;
  inset: 0;
  display: grid;
  grid-template-columns: minmax(320px, 40%) minmax(520px, 1fr);
  min-width: 760px;
  min-height: 560px;
  overflow: hidden;
  background: #ffffff;
  color: #171a23;
  font-family:
    Inter,
    -apple-system,
    BlinkMacSystemFont,
    'Segoe UI',
    sans-serif;
}

.brand-panel {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  overflow: hidden;
  padding: 44px 40px 36px;
  color: #ffffff;
  background: radial-gradient(circle at 53% 46%, rgba(63, 132, 255, 0.18), transparent 31%),
    radial-gradient(circle at 34% 0%, rgba(39, 111, 231, 0.18), transparent 27%),
    linear-gradient(156deg, #061025 0%, #071626 54%, #0b1420 100%);
}

.brand-panel::before,
.brand-panel::after {
  position: absolute;
  content: '';
  pointer-events: none;
}

.brand-panel::before {
  inset: 0;
  background-image: radial-gradient(circle, rgba(255, 255, 255, 0.45) 1px, transparent 1px),
    radial-gradient(circle, rgba(75, 137, 255, 0.45) 1px, transparent 1px);
  background-position:
    32px 24px,
    84px 76px;
  background-size:
    132px 132px,
    176px 176px;
  opacity: 0.16;
}

.brand-panel::after {
  right: -20%;
  bottom: -14%;
  width: 74%;
  height: 28%;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.03);
  box-shadow: -98px -18px 76px rgba(0, 0, 0, 0.2);
}

.brand-copy,
.copyright,
.scene {
  position: relative;
  z-index: 1;
}

.brand-copy h1 {
  margin: 0 0 14px;
  font-size: 38px;
  line-height: 1.08;
  font-weight: 800;
  letter-spacing: 0;
}

.brand-copy h2 {
  margin: 0 0 14px;
  font-size: 17px;
  line-height: 1.35;
  font-weight: 700;
}

.brand-copy p {
  margin: 0;
  color: rgba(255, 255, 255, 0.62);
  font-size: 13px;
  line-height: 1.8;
}

.scene {
  align-self: center;
  width: min(320px, 86%);
  aspect-ratio: 1.18;
  margin-top: 12px;
  transform: translateY(10px);
}

.scene-card {
  position: absolute;
  top: 17%;
  left: 20%;
  width: 56%;
  height: 31%;
  border: 1px solid rgba(98, 229, 182, 0.38);
  border-radius: 4px;
  background: linear-gradient(135deg, rgba(113, 221, 173, 0.68), rgba(49, 116, 189, 0.28));
  box-shadow:
    0 22px 46px rgba(0, 0, 0, 0.35),
    inset 0 0 24px rgba(255, 255, 255, 0.14);
  transform: skewY(-7deg);
}

.scene-card::after {
  position: absolute;
  right: -24%;
  top: 36%;
  width: 22%;
  height: 24%;
  border-radius: 4px;
  background: linear-gradient(135deg, #39c46f, #2e77ff 70%);
  box-shadow: 0 -18px 0 #466aff;
  content: '';
}

.scene-cube {
  position: absolute;
  transform: skewY(-29deg);
  background: linear-gradient(150deg, #5b83bd, #243a58);
  box-shadow: 22px 28px 36px rgba(0, 0, 0, 0.36);
}

.scene-cube::before,
.scene-cube::after {
  position: absolute;
  content: '';
}

.scene-cube::before {
  inset: -42% 0 auto;
  height: 42%;
  background: linear-gradient(145deg, #86b7e9, #385a8a);
  transform: skewX(-52deg);
  transform-origin: bottom;
}

.scene-cube::after {
  inset: 0 -42% 0 auto;
  width: 42%;
  background: linear-gradient(130deg, #182a45, #6f96c4);
  transform: skewY(52deg);
  transform-origin: left;
}

.scene-cube-large {
  left: 20%;
  bottom: 17%;
  width: 24%;
  height: 22%;
}

.scene-cube-large span {
  position: absolute;
  right: -24%;
  top: -54%;
  z-index: 2;
  width: 21px;
  height: 21px;
  border-radius: 50%;
  background: linear-gradient(180deg, #57e27d 0 48%, #3d7bff 48% 100%);
  box-shadow: 0 12px 0 -4px rgba(78, 141, 255, 0.9);
}

.scene-cube-small {
  right: 17%;
  bottom: 17%;
  width: 22%;
  height: 18%;
}

.scene-bars {
  position: absolute;
  top: 36%;
  left: 49%;
  display: flex;
  align-items: end;
  gap: 6px;
  transform: skewY(-24deg);
}

.scene-bars span {
  display: block;
  width: 9px;
  border-radius: 6px 6px 2px 2px;
  background: linear-gradient(180deg, #4bd36b, #487bff);
  box-shadow: 0 9px 18px rgba(49, 105, 255, 0.35);
}

.scene-bars span:nth-child(1) {
  height: 28px;
}

.scene-bars span:nth-child(2) {
  height: 44px;
}

.scene-bars span:nth-child(3) {
  height: 66px;
}

.scene-chip,
.scene-node {
  position: absolute;
  border-radius: 50%;
}

.scene-chip {
  width: 28px;
  height: 28px;
  background: linear-gradient(140deg, #4bdc79 0 48%, #3578ff 48% 100%);
  box-shadow: 0 12px 24px rgba(26, 91, 233, 0.4);
}

.scene-chip-a {
  right: 15%;
  bottom: 35%;
}

.scene-chip-b {
  left: 30%;
  top: 45%;
  width: 20px;
  height: 20px;
}

.scene-avatar {
  position: absolute;
  left: 38%;
  bottom: 42%;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: linear-gradient(180deg, #5feb8b 0 48%, #3d7bff 48% 100%);
  box-shadow: 0 13px 0 -6px rgba(89, 235, 135, 0.9);
}

.scene-node {
  width: 15px;
  height: 15px;
  border: 2px solid rgba(83, 137, 255, 0.9);
  background: rgba(112, 170, 255, 0.22);
  box-shadow: 0 0 0 3px rgba(28, 71, 173, 0.28);
}

.scene-node-a {
  left: 17%;
  bottom: 29%;
}

.scene-node-b {
  right: 30%;
  bottom: 46%;
}

.scene-node-c {
  right: 6%;
  bottom: 31%;
}

.copyright {
  color: rgba(255, 255, 255, 0.82);
  font-size: 12px;
  font-weight: 700;
}

.form-panel {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 64px;
  background: #ffffff;
}

.window-actions {
  position: absolute;
  top: 9px;
  right: 11px;
  display: flex;
  gap: 10px;
}

.action-button {
  width: 32px;
  height: 32px;
  border-color: #e7e9ef;
  color: #9298a5;
  background: #ffffff;
}

.action-button-dark {
  border-color: #8d929b;
  color: #ffffff;
  background: #8d929b;
}

.login-card {
  width: 390px;
  transform: translateY(3px);
}

.login-header {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  margin-bottom: 42px;
}

.logo-mark {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  border-radius: 8px;
  color: #ffffff;
  background: linear-gradient(145deg, #2f8aff, #4269ff);
  box-shadow: 0 8px 16px rgba(56, 116, 255, 0.24);
}

.logo-mark .el-icon {
  font-size: 25px;
}

.login-header h2 {
  margin: 0;
  color: #111111;
  font-size: 26px;
  line-height: 1;
  font-weight: 800;
  letter-spacing: 0;
}

.login-tabs {
  margin-bottom: 23px;
}

.login-tabs :deep(.el-tabs__header) {
  margin: 0;
}

.login-tabs :deep(.el-tabs__nav-wrap::after) {
  height: 1px;
  background-color: #e8ebf0;
}

.login-tabs :deep(.el-tabs__item) {
  height: 36px;
  padding: 0 36px 0 0;
  color: #20242b;
  font-size: 14px;
  font-weight: 700;
}

.login-tabs :deep(.el-tabs__item.is-active) {
  color: #3478f6;
}

.login-tabs :deep(.el-tabs__active-bar) {
  height: 3px;
  border-radius: 3px;
  background-color: #3478f6;
}

.login-form :deep(.el-form-item) {
  margin-bottom: 21px;
}

.login-form :deep(.el-form-item__error) {
  padding-top: 3px;
  color: #ef5a63;
  font-size: 12px;
}

.login-form :deep(.el-input__wrapper) {
  height: 40px;
  border-radius: 4px;
  box-shadow: 0 0 0 1px #dfe3eb inset;
}

.login-form :deep(.el-input__wrapper:hover) {
  box-shadow: 0 0 0 1px #c4cad6 inset;
}

.login-form :deep(.el-input__wrapper.is-focus) {
  box-shadow: 0 0 0 1px #3478f6 inset;
}

.login-form :deep(.is-error .el-input__wrapper) {
  box-shadow: 0 0 0 1px #ef8b92 inset;
}

.login-form :deep(.el-input__inner) {
  color: #2d3138;
  font-size: 14px;
}

.login-form :deep(.el-input__prefix) {
  color: #b4bac6;
  font-size: 16px;
}

.captcha-row {
  display: grid;
  grid-template-columns: 1fr 86px;
  gap: 10px;
  width: 100%;
}

.captcha-button {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 40px;
  overflow: hidden;
  border: 1px solid #e0e4ec;
  border-radius: 3px;
  background: #f8f7f2;
  color: #8b919d;
  cursor: pointer;
}

.captcha-button img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.captcha-button span {
  font-size: 12px;
}

.mobile-login-form :deep(.el-form-item) {
  margin-bottom: 20px;
}

.mobile-row,
.mobile-code-row {
  display: grid;
  width: 100%;
}

.mobile-row {
  grid-template-columns: 64px 1fr;
}

.mobile-code-row {
  grid-template-columns: 1fr 112px;
  gap: 8px;
}

.area-code {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 40px;
  border: 1px solid #dfe3eb;
  border-right: 0;
  border-radius: 4px 0 0 4px;
  color: #7c8491;
  background: #f7f8fb;
  font-size: 14px;
}

.mobile-row :deep(.el-input__wrapper) {
  border-radius: 0 4px 4px 0;
}

.mobile-code-button {
  height: 40px;
  border-radius: 4px;
  border-color: #dfe3eb;
  color: #2d3138;
  background: #ffffff;
  font-weight: 700;
}

.mobile-code-button:hover,
.mobile-code-button:focus {
  border-color: #bfc6d3;
  color: #3478f6;
  background: #ffffff;
}

.mobile-login-form .login-button {
  margin-top: 16px;
}

.mobile-forgot {
  margin-top: 26px;
}

.mobile-forgot :deep(.el-button) {
  height: auto;
  padding: 0;
  color: #2d3138;
  font-size: 14px;
}

.form-options {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 2px 0 22px;
}

.form-options :deep(.el-checkbox) {
  color: #616875;
}

.form-options :deep(.el-checkbox__label),
.form-options :deep(.el-button) {
  font-size: 14px;
}

.form-options :deep(.el-button) {
  height: auto;
  padding: 0;
  color: #4f5868;
}

.login-button {
  width: 100%;
  height: 39px;
  border: none;
  border-radius: 20px;
  font-weight: 700;
  background: #357df8;
}

.login-button:hover,
.login-button:focus {
  background: #246de8;
}

.other-login {
  margin-top: 58px;
  text-align: center;
}

.divider {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 20px;
  margin-bottom: 18px;
}

.divider span {
  height: 1px;
  background: #e5e7ec;
}

.divider strong {
  color: #4b5160;
  font-size: 13px;
  font-weight: 700;
}

.wechat-button {
  width: 39px;
  height: 39px;
  border: none;
  color: #ffffff;
  background: #91db6c;
  box-shadow: 0 8px 14px rgba(116, 202, 85, 0.25);
}

.wechat-button .el-icon {
  font-size: 20px;
}

@media (max-width: 820px) {
  .login-page {
    display: block;
    min-width: 0;
    min-height: 0;
  }

  .brand-panel {
    display: none;
  }

  .form-panel {
    width: 100%;
    height: 100%;
    padding: 56px 24px;
  }

  .login-card {
    width: min(390px, 100%);
  }

  .login-header h2 {
    font-size: 23px;
  }
}
</style>
