// 对axios的二次封装
import axios from 'axios'
import { ElMessage } from 'element-plus'

// 创建axios实例
const service = axios.create({
    baseURL: '/api',
    timeout: 5000
})
// 请求拦截器
service.interceptors.request.use(
    (config) => {
        // 在发送请求之前做些什么
        const token = localStorage.getItem('token')
        if (token) {
            config.headers['token'] = token
        }
        return config
    },
    (error) => {
        // 对请求错误做些什么
        return Promise.reject(error)
    }
)
// 响应拦截器
service.interceptors.response.use(
    (response) => {
        // 对响应数据做点什么
        const { data, config } = response
        // 处理业务状态码
        if (data.code === '200') {
            return data.data
        } else {
            if (data.code === '-1') {
                if (!config.url?.includes('/login')) {
                    ElMessage.error(data.msg || '登录过期，请重新登录')
                    // 清除token
                    localStorage.removeItem('token')
                    // 清除用户信息
                    localStorage.removeItem('userInfo')
                    window.location.href = '/auth/login'
                }
            } else {
                ElMessage.error(data.msg || '账号密码错误')
                return Promise.reject(data.msg)
            }
        }
        return response
    },
    (error) => {
        // 处理 HTTP 层面的错误（如后端返回 401）
        const { response } = error
        if (response && response.status === 401) {
            ElMessage.error(response.data?.msg || '登录已过期，请重新登录')
            localStorage.removeItem('token')
            localStorage.removeItem('userInfo')
            if (!window.location.pathname.includes('/auth/login')) {
                window.location.href = '/auth/login'
            }
        }
        return Promise.reject(error)
    }
)

export default service