import axios from 'axios';

// 统一配置后端地址
const request = axios.create({
  baseURL: 'https://crm-backend-5g20.onrender.com', 
});

// 自动在每次请求头里带上 token
request.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default request;