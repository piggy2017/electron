/*
    访问接口地址
    默认账号:testapi
    默认密码:123456
*/
import request from '@utils/request';

interface UsernameRequest {
  code: string;
  msg: string;
  data?: string | null;
}
export function loginFunc(data): Promise<UsernameRequest> {
  return request({
    url: '/u/loginByJson',
    method: 'post',
    data
  });
}

// 图形验证码
export function captchaImage(params) {
  return request({
    url: '/captcha/image',
    responseType: 'arraybuffer',
    params
  });
}

interface loginByMobileParams {
  mobile: string;
  captcha: string;
}

interface MobileCodeParams {
  mobile: string;
}

// 获取手机验证码
export function getMobileCode(data: MobileCodeParams): Promise<UsernameRequest> {
  return request({
    url: '/captcha/sendRegisterOrLoginCaptcha',
    params: data
  });
}

// 手机验证码登录
export function loginByMobile(data: loginByMobileParams): Promise<UsernameRequest> {
  return request({
    url: '/u/loginByMobile',
    method: 'post',
    data
  });
}
