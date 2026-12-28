<template>
    <el-aside :width="isCollapse ? '64px' : '220px'">
        <el-menu :default-active="currentActiveMenu" class="menu-style" :collapse="isCollapse" :collapse-transition="false" @select="handleMenuSelect">
            <div class="brand">
                <el-image style="width: 50px;height: 40px;margin-right: 10px;" :src="iconUrl" alt="logo"></el-image>
                <div class="info-card" v-show="!isCollapse">
                    <h1 class="brand-title">心理健康顾问</h1>
                    <p class="brand-subtitle">
                        管理后台
                        <el-icon class="theme-toggle" @click="toggleTheme">
                            <component :is="isDark ? 'Moon' : 'Sunny'" />
                        </el-icon>
                    </p>
                </div>
            </div>
            <el-menu-item v-for="item in menuList" :index="item.path" :key="item.path" :class="{'is-active': currentActiveMenu === item.path}">
                <el-icon>
                    <component :is="item.icon" />
                </el-icon>
                <span>{{ item.title }}</span>
            </el-menu-item>
        </el-menu>
    </el-aside>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router';
import { useAdminStore } from '@/stores/admin'

const iconUrl = new URL('@/assets/images/robot.png', import.meta.url).href

// 显式定义后台菜单（不依赖 router.options.routes，避免 Vue Router 规范化后 path 丢失）
const menuList = [
    { path: 'dashboard', title: '统计分析', icon: 'PieChart' },
    { path: 'userInfo', title: '个人中心', icon: 'UserFilled' },
    { path: 'knowledge', title: '心理新知', icon: 'ChatLineSquare' },
    { path: 'consulations', title: '心绪存档', icon: 'Message' },
    { path: 'emotional', title: '心绪洞察', icon: 'User' },
]

const router = useRouter()
const route = useRoute()
const isCollapse = computed(()=>useAdminStore().isCollapse)

// 当前激活的菜单项：取路由 path 去掉 /back/ 前缀，与 menu-item 的 index 对应
const currentActiveMenu = computed(() => {
    const match = route.path.match(/^\/back\/(.+)$/)
    return match ? match[1] : ''
})

// 点击菜单项跳转
const handleMenuSelect = (index) => {
    router.push(`/back/${index}`).catch(() => {})
}

// 主题切换：默认白天模式，点击切换夜晚模式
const isDark = ref(localStorage.getItem('admin-theme') === 'dark')

const toggleTheme = () => {
    isDark.value = !isDark.value
    localStorage.setItem('admin-theme', isDark.value ? 'dark' : 'light')
    document.documentElement.classList.toggle('dark', isDark.value)
}

onMounted(() => {
    // 初始化时应用主题
    document.documentElement.classList.toggle('dark', isDark.value)
})

</script>

<style lang="scss" scoped>
.menu-style {
    height: 100%;
    border-right: none !important;
    background: linear-gradient(180deg, #1e1b4b 0%, #312e81 50%, #3730a3 100%);
    --el-menu-bg-color: transparent;
    --el-menu-text-color: rgba(255, 255, 255, .78);
    --el-menu-active-color: #fff;
    --el-menu-hover-bg-color: rgba(255, 255, 255, .12);
    --el-menu-hover-text-color: #fff;

    .brand {
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 18px 16px 22px;
        margin-bottom: 6px;
        border-bottom: 1px solid rgba(255, 255, 255, .12);

        .info-card {
            text-align: left;

            .brand-title {
                font-size: 20px;
                font-weight: bold;
                margin-top: 5px;
                background: linear-gradient(135deg, #a5b4fc, #c4b5fd);
                -webkit-background-clip: text;
                background-clip: text;
                -webkit-text-fill-color: transparent;
            }

            .brand-subtitle {
                display: flex;
                align-items: center;
                gap: 8px;
                font-size: 14px;
                margin-bottom: 5px;
                color: rgba(255, 255, 255, .6);

                .theme-toggle {
                    cursor: pointer;
                    font-size: 18px;
                    color: #fbbf24;
                    transition: all .3s ease;
                    padding: 2px;
                    border-radius: 50%;

                    &:hover {
                        transform: rotate(20deg) scale(1.15);
                        background: rgba(251, 191, 36, .18);
                    }
                }
            }
        }
    }

    :deep(.el-menu-item) {
        margin: 4px 12px;
        border-radius: 10px;
        height: 48px;
        line-height: 48px;
        transition: all .25s ease;

        &.is-active {
            background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
            color: #fff !important;
            font-weight: 600;
            box-shadow: 0 4px 14px rgba(99, 102, 241, .4);

            &::before {
                content: '';
                position: absolute;
                left: 0;
                top: 50%;
                transform: translateY(-50%);
                width: 3px;
                height: 22px;
                border-radius: 0 4px 4px 0;
                background: #c4b5fd;
            }
        }

        &:hover {
            background: rgba(255, 255, 255, .1) !important;
        }
    }
}
</style>
