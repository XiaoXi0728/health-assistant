<template>
    <div class="session-detail-page">
        <!-- 顶部返回栏 -->
        <div class="top-bar">
            <el-button class="back-btn" @click="goBack">
                <el-icon><ArrowLeft /></el-icon>
                返回个人中心
            </el-button>
            <h1 class="top-title">{{ currentSessionTitle }}</h1>
            <div class="top-right"></div>
        </div>

        <div class="message-container">
            <div v-loading="messageLoading" class="message-list">
                <el-empty v-if="!messageLoading && messages.length === 0" description="该会话暂无消息" />
                <div v-for="msg in messages" :key="msg.id" class="message-item"
                    :class="msg.senderType === 1 ? 'user-message' : 'ai-message'">
                    <div class="message-avatar">
                        <el-avatar :src="msg.senderType === 1 ? userAvatar : aiAvatar" :size="36" />
                    </div>
                    <div class="message-body">
                        <div class="message-name">{{ msg.senderType === 1 ? userName : '小度' }}</div>
                        <div class="message-bubble">
                            <MarkdownRenderer v-if="msg.senderType === 2" :content="msg.content" :is-ai-message="true" />
                            <p v-else style="white-space: pre-wrap; margin: 0;">{{ msg.content }}</p>
                        </div>
                        <div class="message-time">{{ msg.createdAt }}</div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft } from '@element-plus/icons-vue'
import { getSessionDetail } from '@/api/frontend'
import MarkdownRenderer from '@/components/MarkdownRenderer.vue'

const route = useRoute()
const router = useRouter()

const sessionId = computed(() => route.params.id)
const messages = ref([])
const messageLoading = ref(false)
const currentSessionTitle = ref('对话详情')

const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}')
const userName = userInfo.username || '用户'
const userAvatar = userInfo.avatar || new URL('@/assets/images/user.jpg', import.meta.url).href
const aiAvatar = new URL('@/assets/images/robot.png', import.meta.url).href

const goBack = () => {
    router.push('/userInfo')
}

const loadMessages = () => {
    messageLoading.value = true
    getSessionDetail(sessionId.value).then(res => {
        messages.value = res || []
    }).finally(() => {
        messageLoading.value = false
    })
}

onMounted(() => {
    loadMessages()
})
</script>

<style scoped lang="scss">
.session-detail-page {
    min-height: calc(100vh - 190px);
    background: linear-gradient(135deg, #0b0d1f 0%, #131035 50%, #0a1f3d 100%);
    position: relative;
    display: flex; flex-direction: column;

    &::before {
        content: ''; position: absolute; inset: 0;
        background-image:
            linear-gradient(rgba(139, 92, 246, 0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(56, 189, 248, 0.04) 1px, transparent 1px);
        background-size: 50px 50px; pointer-events: none;
    }

    // 顶部返回栏
    .top-bar {
        position: relative; z-index: 2;
        display: flex; align-items: center; justify-content: space-between;
        max-width: 900px; margin: 0 auto;
        padding: 18px 32px;
        width: 100%;

        .back-btn {
            display: flex; align-items: center; gap: 6px;
            background: rgba(99, 102, 241, 0.12) !important;
            border: 1px solid rgba(139, 92, 246, 0.3) !important;
            color: #c4b5fd !important; font-size: 13px !important;
            border-radius: 10px !important; padding: 8px 14px !important;
            transition: all .25s ease;
            &:hover { background: rgba(99, 102, 241, 0.22) !important; color: #fff !important; transform: translateX(-2px); }
        }
        .top-title {
            margin: 0; font-size: 18px; font-weight: 700;
            background: linear-gradient(135deg, #a78bfa 0%, #22d3ee 100%);
            -webkit-background-clip: text; -webkit-text-fill-color: transparent;
        }
        .top-right { width: 100px; }
    }

    // 消息区
    .message-container {
        position: relative; z-index: 2;
        flex: 1; max-width: 900px; margin: 0 auto;
        width: 100%; padding: 0 32px 32px;
    }

    .message-list {
        background: linear-gradient(135deg, rgba(30, 27, 75, 0.6) 0%, rgba(15, 23, 42, 0.8) 100%);
        border: 1px solid rgba(139, 92, 246, 0.18);
        border-radius: 20px; padding: 24px;
        min-height: 400px;
        display: flex; flex-direction: column; gap: 20px;
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
        backdrop-filter: blur(16px);
    }

    .message-item {
        display: flex; gap: 12px; align-items: flex-start;

        &.user-message { flex-direction: row-reverse;
            .message-body { align-items: flex-end; text-align: right; }
            .message-name { text-align: right; }
            .message-bubble {
                background: linear-gradient(135deg, rgba(99, 102, 241, 0.9), rgba(139, 92, 246, 0.9));
                border-radius: 16px 16px 4px 16px;
            }
        }
        &.ai-message {
            .message-bubble {
                background: rgba(15, 23, 42, 0.7);
                border: 1px solid rgba(139, 92, 246, 0.25);
                border-radius: 16px 16px 16px 4px;
            }
        }

        .message-avatar {
            .el-avatar {
                border: 2px solid rgba(139, 92, 246, 0.4);
            }
        }
        .message-body {
            max-width: 75%;
            display: flex; flex-direction: column; gap: 4px;
        }
        .message-name {
            font-size: 12px; color: #94a3b8; font-weight: 500;
        }
        .message-bubble {
            padding: 12px 16px;
            color: #e2e8f0; font-size: 14px; line-height: 1.7;
            word-break: break-word;
        }
        .message-time {
            font-size: 11px; color: #475569;
        }
    }
}
</style>
