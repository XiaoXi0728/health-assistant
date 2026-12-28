<template>
    <div class="navbar">
        <div class="flex-box">
            <el-button class="collapse-btn" @click="handleCollapse">
                <el-icon>
                    <Expand />
                </el-icon>
            </el-button>
            <p class="page-title">{{ route.meta.title }}</p>
        </div>
        <div class="flex-box">
            <el-dropdown @command="handleCommand">
                <div class="user-info">
                    <el-avatar :src="userAvatar" size="default" />
                    <p class="user-name">{{ currentUser.username }}</p>
                    <el-icon>
                        <ArrowDown />
                    </el-icon>
                </div>
                <template #dropdown>
                    <el-dropdown-menu>
                        <el-dropdown-item command="profile">个人中心</el-dropdown-item>
                        <el-dropdown-item command="logout" divided>退出登录</el-dropdown-item>
                    </el-dropdown-menu>
                </template>
            </el-dropdown>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useAdminStore } from '@/stores/admin'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { logout } from '@/api/admin'
import { fileBaseUrl } from '@/config/index.js'

const router = useRouter()
const route = useRoute()

const defaultAvatar = new URL('@/assets/images/user.jpg', import.meta.url).href
// 当前登录用户信息（登录时已存入 localStorage，路由守卫保证存在）
const currentUser = ref(JSON.parse(localStorage.getItem('userInfo') || '{}'))
// 头像：相对路径需拼接文件服务地址
const userAvatar = computed(() => {
    const path = currentUser.value.avatar
    if (!path) return defaultAvatar
    if (path.startsWith('http')) return path
    if (!path.startsWith('/uploads')) return defaultAvatar
    return fileBaseUrl + path
})

// 个人中心修改资料后同步顶部头像/昵称
onMounted(() => {
    window.addEventListener('user-updated', () => {
        try { currentUser.value = JSON.parse(localStorage.getItem('userInfo') || '{}') } catch (e) { currentUser.value = {} }
    })
})
const handleCommand = (command) => {
    if (command === 'profile') {
        // 跳转个人中心
        router.push('/back/userInfo').catch(() => {
            // 已在当前页面时忽略 NavigationDuplicated 错误
        })
        return
    }
    if (command === 'logout') {
        // 处理退出登录逻辑
        ElMessageBox.confirm('确定退出登录吗？', '提示', {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
        }).then(() => {
            logout().then(() => {
                // 清除用户信息和token
                localStorage.removeItem('token')
                localStorage.removeItem('userInfo')
                // 跳转到登录页
                router.push('/auth/login')
                ElMessage({
                    message: '退出登录成功',
                    type: 'success'
                })
            })
        }).catch(() => {
            // 取消退出登录
            ElMessage({
                message: '已取消退出登录',
                type: 'info'
            })
        })
    }
}
const handleCollapse = () => {
    useAdminStore().toggleCollapse()
}
</script>

<style lang="scss" scoped>
.navbar {
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 20px;
    background: rgba(255, 255, 255, .85);
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
    box-shadow: 0 2px 12px rgba(0, 21, 41, .06);
    border-bottom: 1px solid rgba(229, 231, 235, .6);

    .flex-box {
        display: flex;
        align-items: center;
        justify-content: center;

        .collapse-btn {
            border: none;
            background: rgba(99, 102, 241, .08);
            color: #6366f1;
            border-radius: 10px;
            transition: all .25s ease;

            &:hover {
                background: rgba(99, 102, 241, .16);
                transform: scale(1.05);
            }
        }

        .user-info {
            display: flex;
            align-items: center;
            cursor: pointer;
            padding: 6px 12px;
            border-radius: 999px;
            background: rgba(99, 102, 241, .06);
            transition: all .25s ease;

            &:hover {
                background: rgba(99, 102, 241, .12);
            }

            .user-name {
                margin: 0 10px;
                font-weight: 600;
                color: #1f2937;
            }
        }
    }

    .page-title {
        font-size: 22px;
        margin-left: 18px;
        font-weight: bold;
        background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
        -webkit-background-clip: text;
        background-clip: text;
        -webkit-text-fill-color: transparent;
    }
}
</style>
