<template>
    <div class="frontend-layout">
        <div class="navbar-container">
            <!-- 装饰光斑 -->
            <div class="nav-glow nav-glow-1"></div>
            <div class="nav-glow nav-glow-2"></div>

            <div class="nav-inner">
                <!-- 品牌区 -->
                <div class="brand-section">
                    <div class="brand-logo-wrap">
                        <el-image :src="brandLogo" class="brand-logo" alt="品牌logo" />
                        <div class="brand-ring"></div>
                    </div>
                    <div class="brand-text">
                        <h1 class="brand-name">心理健康 AI 顾问</h1>
                        <span class="brand-sub">AI 陪伴 · 温暖治愈</span>
                    </div>
                </div>

                <!-- 导航菜单 -->
                <div class="nav-section">
                    <router-link to="/" class="nav-item" :class="{ active: $route.path === '/' }">
                        <el-icon><HomeFilled /></el-icon>
                        <span>首页</span>
                    </router-link>
                    <router-link v-if="isLoggedIn" to="/consultation" class="nav-item" :class="{ active: $route.path.startsWith('/consultation') }">
                        <el-icon><ChatDotRound /></el-icon>
                        <span>AI 陪伴对话</span>
                    </router-link>
                    <router-link v-if="isLoggedIn" to="/emotion-diary" class="nav-item" :class="{ active: $route.path.startsWith('/emotion-diary') }">
                        <el-icon><EditPen /></el-icon>
                        <span>心绪洞察</span>
                    </router-link>
                    <router-link to="/knowledge" class="nav-item" :class="{ active: $route.path.startsWith('/knowledge') }">
                        <el-icon><Reading /></el-icon>
                        <span>心理新知</span>
                    </router-link>
                </div>

                <!-- 用户区 -->
                <div class="user-section">
                    <template v-if="isLoggedIn">
                        <el-dropdown @command="handleCommand" class="user-dropdown">
                            <div class="user-trigger">
                                <el-avatar :src="userAvatar" :size="34" />
                                <span class="user-name">{{ userName }}</span>
                                <el-icon class="arrow-icon"><ArrowDown /></el-icon>
                            </div>
                            <template #dropdown>
                                <el-dropdown-menu>
                                    <el-dropdown-item command="profile">
                                        <el-icon><User /></el-icon>
                                        <span>个人中心</span>
                                    </el-dropdown-item>
                                    <el-dropdown-item command="logout" divided>
                                        <el-icon><SwitchButton /></el-icon>
                                        <span>退出登录</span>
                                    </el-dropdown-item>
                                </el-dropdown-menu>
                            </template>
                        </el-dropdown>
                    </template>
                    <template v-else>
                        <router-link to="/auth/login" class="nav-item">
                            <el-icon><User /></el-icon>
                            <span>登录</span>
                        </router-link>
                        <router-link to="/auth/register" class="btn-register">
                            免费注册
                            <el-icon><Right /></el-icon>
                        </router-link>
                    </template>
                </div>
            </div>
        </div>

        <div class="main-content">
            <router-view></router-view>
        </div>

        <div class="footer-container">
            <div class="footer-content">
                <div class="footer-left">
                    <span class="footer-logo">💜</span>
                    <span>心理健康 AI 顾问 · 2026</span>
                </div>
                <div class="footer-right">
                    <span>陪伴每一个需要温暖的瞬间</span>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { logout } from '@/api/admin'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { HomeFilled, ChatDotRound, EditPen, Reading, User, Right, SwitchButton, ArrowDown } from '@element-plus/icons-vue'
import { fileBaseUrl } from '@/config/index.js'

const router = useRouter()
const brandLogo = new URL('@/assets/images/robot.png', import.meta.url).href
const isLoggedIn = ref(false)

const userInfo = ref(JSON.parse(localStorage.getItem('userInfo') || '{}'))
const userName = computed(() => userInfo.value.username || '访客')
// 头像：相对路径需拼接文件服务地址
const userAvatar = computed(() => {
    const path = userInfo.value.avatar
    if (!path) return new URL('@/assets/images/user.jpg', import.meta.url).href
    if (path.startsWith('http')) return path
    if (!path.startsWith('/uploads')) return new URL('@/assets/images/user.jpg', import.meta.url).href
    return fileBaseUrl + path
})

// 个人中心修改资料后同步顶部头像/昵称
onMounted(() => {
    window.addEventListener('user-updated', () => {
        try { userInfo.value = JSON.parse(localStorage.getItem('userInfo') || '{}') } catch (e) { userInfo.value = {} }
    })
})

const handleLogout = () => {
    ElMessageBox.confirm('确定退出登录吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
    }).then(() => {
        logout().then(() => {
            localStorage.removeItem('token')
            localStorage.removeItem('userInfo')
            router.push('/auth/login')
            ElMessage.success('退出登录成功')
        })
    }).catch(() => {})
}

const handleCommand = (command) => {
    if (command === 'profile') {
        router.push('/userInfo')
        return
    }
    if (command === 'logout') {
        handleLogout()
    }
}

onMounted(() => {
    isLoggedIn.value = localStorage.getItem('token') !== null
})
</script>

<style scoped lang="scss">
.frontend-layout {
    min-height: 100vh;
    display: flex; flex-direction: column;
    background: #0b0d1f;

    // ========= 顶部导航 =========
    .navbar-container {
        position: sticky; top: 0; z-index: 100;
        background: linear-gradient(135deg, rgba(11, 13, 31, 0.95) 0%, rgba(15, 23, 42, 0.95) 100%);
        backdrop-filter: blur(20px);
        border-bottom: 1px solid rgba(139, 92, 246, 0.2);
        overflow: hidden;

        .nav-glow {
            position: absolute; border-radius: 50%; filter: blur(60px);
            opacity: 0.4; pointer-events: none;
            &-1 { width: 300px; height: 300px; background: #8b5cf6; top: -150px; left: -80px; }
            &-2 { width: 250px; height: 250px; background: #22d3ee; top: -120px; right: -60px; opacity: 0.25; }
        }

        .nav-inner {
            position: relative; z-index: 2;
            max-width: 1280px; margin: 0 auto;
            padding: 0 32px; height: 72px;
            display: flex; align-items: center; justify-content: space-between;
        }

        .brand-section {
            display: flex; align-items: center; gap: 14px;

            .brand-logo-wrap {
                position: relative; width: 48px; height: 48px;
                display: flex; align-items: center; justify-content: center;
                .brand-logo { width: 44px; height: 44px; border-radius: 12px; }
                .brand-ring {
                    position: absolute; inset: -3px; border-radius: 14px;
                    background: linear-gradient(135deg, #8b5cf6, #22d3ee);
                    z-index: -1; opacity: 0.7;
                    animation: ringPulse 3s ease-in-out infinite;
                }
            }
            .brand-text {
                display: flex; flex-direction: column;
                .brand-name {
                    margin: 0; font-size: 18px; font-weight: 800; letter-spacing: 1px;
                    background: linear-gradient(135deg, #a5b4fc 0%, #67e8f9 100%);
                    -webkit-background-clip: text; -webkit-text-fill-color: transparent;
                }
                .brand-sub { font-size: 10px; color: #64748b; letter-spacing: 2px; }
            }
        }

        .nav-section {
            display: flex; align-items: center; gap: 6px;
            background: rgba(30, 27, 75, 0.5);
            border: 1px solid rgba(139, 92, 246, 0.18);
            border-radius: 999px; padding: 6px;
            backdrop-filter: blur(10px);

            .nav-item {
                display: flex; align-items: center; gap: 6px;
                padding: 8px 16px; border-radius: 999px;
                color: #94a3b8; font-size: 14px; font-weight: 500;
                transition: all .25s ease; text-decoration: none;

                &:hover { color: #c4b5fd; background: rgba(139, 92, 246, 0.1); }
                &.active {
                    color: #fff;
                    background: linear-gradient(135deg, #6366f1, #8b5cf6);
                    box-shadow: 0 4px 14px rgba(99, 102, 241, 0.5);
                }
            }
        }

        .user-section {
            display: flex; align-items: center; gap: 12px;

            .user-dropdown {
                :deep(.el-dropdown-menu) {
                    background: rgba(15, 23, 42, 0.95) !important;
                    border: 1px solid rgba(139, 92, 246, 0.25) !important;
                    border-radius: 12px !important;
                    padding: 6px !important;
                    box-shadow: 0 8px 28px rgba(0, 0, 0, 0.5) !important;
                }
                :deep(.el-dropdown-menu__item) {
                    color: #c4b5fd !important;
                    border-radius: 8px !important;
                    padding: 10px 16px !important;
                    font-size: 13px !important;
                    display: flex; align-items: center; gap: 8px;
                    transition: all .2s ease;
                    &:hover {
                        background: linear-gradient(135deg, rgba(99, 102, 241, 0.2), rgba(139, 92, 246, 0.15)) !important;
                        color: #fff !important;
                    }
                }
                :deep(.el-dropdown-menu__item--divided) {
                    border-color: rgba(139, 92, 246, 0.2) !important;
                }
                :deep(.el-dropdown-menu__item--divided::before) {
                    background: rgba(139, 92, 246, 0.2) !important;
                }
            }

            .user-trigger {
                display: flex; align-items: center; gap: 10px;
                cursor: pointer; padding: 4px 12px 4px 4px;
                border-radius: 999px;
                background: rgba(30, 27, 75, 0.5);
                border: 1px solid rgba(139, 92, 246, 0.2);
                transition: all .25s ease;

                &:hover {
                    background: rgba(99, 102, 241, 0.15);
                    border-color: rgba(139, 92, 246, 0.45);
                }

                .el-avatar {
                    border: 2px solid rgba(139, 92, 246, 0.5);
                    box-shadow: 0 0 12px rgba(99, 102, 241, 0.4);
                }

                .user-name {
                    font-size: 13px; color: #c4b5fd; font-weight: 500;
                    max-width: 80px; white-space: nowrap;
                    overflow: hidden; text-overflow: ellipsis;
                }
                .arrow-icon {
                    font-size: 12px; color: #64748b;
                    transition: transform .25s ease;
                }
            }

            .btn-register {
                display: flex; align-items: center; gap: 4px;
                padding: 8px 18px; border-radius: 999px;
                background: linear-gradient(135deg, #22d3ee, #6366f1);
                color: #fff; font-size: 13px; font-weight: 600; text-decoration: none;
                box-shadow: 0 4px 14px rgba(99, 102, 241, 0.5);
                transition: all .25s ease;
                &:hover { transform: translateY(-2px); box-shadow: 0 8px 22px rgba(99, 102, 241, 0.6); }
            }
        }
    }

    // ========= 主内容 =========
    .main-content { flex: 1; }

    // ========= 底部 Footer =========
    .footer-container {
        background: linear-gradient(135deg, #0b0d1f, #0f172a);
        border-top: 1px solid rgba(139, 92, 246, 0.15);
        padding: 18px 0;

        .footer-content {
            max-width: 1280px; margin: 0 auto; padding: 0 32px;
            display: flex; justify-content: space-between; align-items: center;

            .footer-left {
                display: flex; align-items: center; gap: 8px;
                font-size: 13px; color: #64748b;
                .footer-logo { font-size: 18px; }
            }
            .footer-right { font-size: 12px; color: #475569; letter-spacing: 1px; }
        }
    }
}

@keyframes ringPulse {
    0%, 100% { opacity: 0.7; transform: scale(1); }
    50%      { opacity: 0.4; transform: scale(1.08); }
}
</style>
