import axios from 'axios';
import { ElMessage } from 'element-plus';
import router from '@/router';

const request = axios.create({
  baseURL: '/api',
  timeout: 10000,
});

const readLoginUser = () => {
  try { return JSON.parse(localStorage.getItem('loginUser') || 'null') } catch { return null }
}

request.interceptors.request.use(
  (config) => {
    const user = readLoginUser()
    if (user?.token) config.headers.token = user.token
    return config
  },
  (error) => {
    return Promise.reject(error);
  }
);


let handling401=false
request.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error) => {
    const status = error.response?.status
    if(status===401&&!handling401){
      handling401=true
      ElMessage.error("登录失效，请重新登录")
      localStorage.removeItem('loginUser')
      router.replace('/login').finally(()=>{handling401=false})
    } else if (status >= 500) {
      ElMessage.error('服务器繁忙，请稍后重试')
    } else if (!error.response) {
      ElMessage.error('网络异常，请检查网络或稍后重试')
    }
    return Promise.reject(error)
  }
);

export default request;