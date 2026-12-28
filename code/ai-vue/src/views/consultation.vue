<template>
    <div class="consultation-container">

        <!-- ============ 顶部舞台式聊天头 ============ -->
        <div class="stage-header">
            <div class="stage-left">
                <div class="ai-avatar-wrap">
                    <div class="ai-ring ai-ring-1"></div>
                    <div class="ai-ring ai-ring-2"></div>
                    <div class="ai-avatar">
                        <el-image :src="iconUrl" style="width: 45px;height: 45px; border-radius: 50%;" alt="AI助手"></el-image>
                    </div>
                    <div class="ai-pulse"></div>
                </div>
                <div class="ai-meta">
                    <h1 class="ai-title"> 小度 AI 顾问</h1>
                    <div class="ai-status">
                        <span class="dot"></span>
                        在线陪伴中 · 已服务 {{ sessionList.length }} 位用户
                    </div>
                </div>
            </div>

            <!-- 情绪分数环 -->
            <div class="stage-center">
                <div class="emotion-ring" :class="{'ring-warn': currentEmotion.isNegative}">
                    <svg viewBox="0 0 100 100">
                        <circle cx="50" cy="50" r="42" class="ring-bg"/>
                        <circle cx="50" cy="50" r="42" class="ring-fg"
                            :stroke-dasharray="264"
                            :stroke-dashoffset="264 - (264 * (currentEmotion.emotionScore || 50) / 100)"/>
                    </svg>
                    <div class="ring-label">
                        <div class="ring-score">{{ currentEmotion.emotionScore || 50 }}</div>
                        <div class="ring-name">{{ currentEmotion.primaryEmotion || '中性' }}</div>
                    </div>
                </div>
                <div class="emotion-risk">
                    <span class="risk-tag" :class="'risk-' + (currentEmotion.riskLevel || 0)">
                        {{ getRiskText(currentEmotion.riskLevel) }}
                    </span>
                    <div class="intensity-dots">
                        <span v-for="dot in 3" :key="dot" class="dot"
                            :class="{'active': getIntensityClass(currentEmotion.emotionScore) >= dot}"></span>
                    </div>
                </div>
            </div>

            <div class="stage-right">
                <el-button class="btn-new" @click="createNewFrontendSession">
                    <el-icon><Plus /></el-icon>
                    开启新对话
                </el-button>
            </div>
        </div>

        <!-- ============ 全宽聊天消息区 ============ -->
        <div class="chat-stage">
            <div class="chat-messages" ref="messagesScrollRef">
                <div class="message-item ai-message" v-if="messages.length === 0">
                    <div class="message-avatar">
                        <el-image :src="iconUrl" style="width: 35px;height: 35px; border-radius: 50%;" alt="AI助手"></el-image>
                    </div>
                    <div class="message-content">
                        <div class="message-name">小度</div>
                        <div class="message-bubble">
                            <p>您好！我是筱兮，您的AI心理健康顾问，我可以为您提供专业的心理健康咨询。请告诉我您的问题或需求。</p>
                        </div>
                        <div class="message-time">刚刚</div>
                    </div>
                </div>
                <div v-for="msg in messages" :key="msg.id" class="message-item" 
                    :class="msg.senderType === 1 ? 'user-message' : 'ai-message'">
                    <div class="message-avatar">
                        <el-image v-if="msg.senderType === 1" :src="iconUrl3" style="width: 35px;height: 35px; border-radius: 50%;" alt="用户"></el-image>
                        <el-image v-else :src="iconUrl" style="width: 35px;height: 35px; border-radius: 50%;" alt="AI助手"></el-image>
                    </div>
                    <div class="message-content">
                        <div class="message-name">{{ msg.senderType === 1 ? userName : '小度' }}</div>
                        <div class="message-bubble">
                            <div v-if="msg.senderType === 2 && isAiTyping && !msg.content && isLastMessage(msg)" class="typing-indicator">
                                <div class="typing-dot"></div>
                                <div class="typing-dot"></div>
                                <div class="typing-dot"></div>
                            </div>
                            <div v-else-if="msg.isError" class="error-message">
                                <p>{{ msg.content }}</p>
                            </div>
                            <MarkdownRenderer v-else-if="msg.senderType === 2 && !msg.isError"
                                :content="msg.content" :is-ai-message="true" />
                            <p v-else-if="msg.content" v-html="formatMessageContent(msg.content)"></p>
                        </div>
                        <div class="message-time">{{ msg.senderType === 2 && isAiTyping && isLastMessage(msg) ? '正在输入...' : msg.createdAt }}</div>
                    </div>
                </div>
            </div>
        </div>

        <!-- ============ 底部输入区 + 历史会话横向 Tab ============ -->
        <div class="bottom-dock">
            <!-- 输入区 -->
            <div class="chat-input">
                <div class="input-wrap">
                    <el-input v-model="userMessage" placeholder="请输入您想要分享的内容..." type="textarea" :rows="2"
                        :disabled="isAiTyping" @keydown="handleKeyDown" clearable />
                </div>
                <div class="input-tools">
                    <span class="hint">Enter 发送 · Shift+Enter 换行</span>
                    <span class="counter">{{ userMessage.length }} / 500</span>
                    <el-button :disabled="!userMessage.trim() || userMessage.length > 500" type="primary" class="send-btn" @click="sendMessage">
                        发送
                        <el-icon><Promotion /></el-icon>
                    </el-button>
                </div>
            </div>

            <!-- 历史会话横向 Tab -->
            <div class="session-tabs" v-if="sessionList.length > 0">
                <div class="tabs-label">历史会话</div>
                <div class="tabs-scroll">
                    <div v-for="session in sessionList" :key="session.id"
                        class="session-tab"
                        :class="{'active': currentSession && currentSession.sessionId === ('session_' + session.id)}"
                        @click="handleSessionClick(session)">
                        <div class="tab-title">{{ sessionTitleOf(session) }}</div>
                        <div class="tab-meta">
                            <span>{{ session.startedAt }}</span>
                            <span>{{ session.messageCount || 0 }} 条</span>
                        </div>
                        <el-icon class="tab-delete" @click.stop="handleDeleteSession(session.id)">
                            <DeleteFilled />
                        </el-icon>
                    </div>
                </div>
            </div>
        </div>

        <!-- ============ 右下角浮动 AI 建议卡 ============ -->
        <transition name="float-fade">
            <div class="float-suggest" v-if="currentEmotion.suggestion || (currentEmotion.isNegative && currentEmotion.riskLevel > 1)">
                <div class="float-header">
                    <span class="float-icon">💖</span>
                    <span class="float-title">AI 情绪观察</span>
                </div>
                <div class="float-body" v-if="currentEmotion.suggestion">
                    {{ currentEmotion.suggestion }}
                </div>
                <div class="float-body" v-if="currentEmotion.isNegative && currentEmotion.riskLevel > 1">
                    <div class="risk-warn">⚠️ {{ currentEmotion.riskDescription }}</div>
                </div>
                <div class="float-actions" v-if="currentEmotion.improvementSuggestions.length > 0">
                    <div class="act-label">治愈小行动</div>
                    <div class="act-list">
                        <span v-for="(a, i) in currentEmotion.improvementSuggestions" :key="i" class="act-chip">✨ {{ a }}</span>
                    </div>
                </div>
            </div>
        </transition>
    </div>
</template>

<script setup>
import { ChatRound, Clock, DeleteFilled, Promotion } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { ref, onMounted, nextTick, watch } from 'vue'
import { startSession, getSessionList, deleteSession, getSessionDetail, getSessionEmotion } from '@/api/frontend'
import MarkdownRenderer from '@/components/MarkdownRenderer.vue'
import { fetchEventSource } from '@microsoft/fetch-event-source'

const iconUrl = new URL('@/assets/images/robot.png', import.meta.url).href
const iconUrl2 = new URL('@/assets/images/like.png', import.meta.url).href
const iconUrl3 = new URL('@/assets/images/user.jpg', import.meta.url).href

// 当前登录用户昵称，用于消息气泡显示
const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}')
const userName = userInfo.username || userInfo.nickname || '我'
// 从登录时保存的用户信息中获取当前登录用户（路由守卫已保证存在）

const createNewFrontendSession = () => {
    const newSession = {
        sessionId: `temp_${Date.now()}`,
        status: 'TEMP',
        sessionTitle: '新对话',
    }
    currentSession.value = newSession
    messages.value = []
    isAiTyping.value = false
    currentEmotion.value = {
        primaryEmotion: '中性',
        emotionScore: 50,
        isNegative: false,
        riskLevel: 0,
        suggestion: '情绪状态平稳',
        improvementSuggestions: [],
        riskDescription: ''
    }
}

const currentSession = ref(null)
const sessionList = ref([])
const messages = ref([])
// 消息滚动容器：新消息/AI 流式回复时自动滚到底部
const messagesScrollRef = ref(null)
const scrollToBottom = () => {
    nextTick(() => {
        const el = messagesScrollRef.value
        if (el) el.scrollTop = el.scrollHeight
    })
}
watch(messages, scrollToBottom, { deep: true })
// 是否为列表最后一条消息（“正在输入”只应出现在最新一条AI消息上）
const isLastMessage = (msg) => messages.value[messages.value.length - 1] === msg
const userMessage = ref('')
const isAiTyping = ref(false)
const currentEmotion = ref({
    primaryEmotion: '中性',
    emotionScore: 50,
    isNegative: false,
    riskLevel: 0,
    suggestion: '情绪状态平稳',
    improvementSuggestions: [],
    riskDescription: ''
})

const loadSessionEmotion = (sessionId) => {
    const id = sessionId.toString().startsWith('session_') ? sessionId : `session_${sessionId}`
    getSessionEmotion(id).then(res => { currentEmotion.value = res })
}
const getIntensityClass = (score) => {
    if (score >= 61) return 3
    if (score >= 31) return 2
    return 1
}
const getRiskText = (level) => {
    switch (level) {
        case 0: return '正常'
        case 1: return '关注'
        case 2: return '预警'
        case 3: return '危机'
        default: return '正常'
    }
}
const handleKeyDown = (e) => { if (e.key === 'Enter') sendMessage() }

const sendMessage = () => {
    if (!userMessage.value.trim()) return
    if (isAiTyping.value) { ElMessage({ message: '请稍后，AI助手正在输入中', type: 'info' }); return }
    const message = userMessage.value.trim()
    userMessage.value = ''
    if (currentSession.value.status === 'TEMP') {
        startNewSession(message)
    } else {
        messages.value.push({ id: Date.now(), senderType: 1, content: message, createAt: new Date().toISOString() })
        startAIResponse(currentSession.value.sessionId, message)
    }
}

const startNewSession = (message) => {
    const sessionParams = { initialMessage: message }
    sessionParams.sessionTitle = currentSession.value.sessionTitle === '新对话'
        ? `宁渡AI助手 - ${new Date().toLocaleDateString()}`
        : currentSession.value.sessionTitle
    startSession(sessionParams).then(res => {
        const sessionData = { sessionId: res.sessionId, status: res.status, sessionTitle: sessionParams.sessionTitle }
        if (currentSession.value.status === 'TEMP' && currentSession.value) {
            Object.assign(currentSession.value, sessionData)
        } else {
            currentSession.value = sessionData
        }
        getSessionPage()
        messages.value.push({ id: Date.now(), senderType: 1, content: message, createAt: new Date().toISOString() })
        startAIResponse(currentSession.value.sessionId, message)
    })
}

const startAIResponse = (sessionId, userMessage) => {
    if (isAiTyping.value) { ElMessage({ message: '请稍后，AI助手正在输入中', type: 'info' }); return }
    isAiTyping.value = true
    const aiMessage = {
        id: `ai_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
        senderType: 2, content: '', createAt: new Date().toISOString(),
    }
    messages.value.push(aiMessage)
    const ctrl = new AbortController()
    fetchEventSource('/api/psychological-chat/stream', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Token': localStorage.getItem('token') || '',
            'Accept': 'text/event-stream',
        },
        body: JSON.stringify({ sessionId, userMessage }),
        signal: ctrl.signal,
        onopen: (response) => {
            if (response.headers.get('Content-Type') !== 'text/event-stream') {
                ElMessage.error('服务器返回非流式数据')
            }
        },
        onmessage: (event) => {
            const raw = event.data.trim()
            if (!raw) return
            const aiMsg = messages.value[messages.value.length - 1]
            if (event.event === 'done') {
                isAiTyping.value = false
                ctrl.abort()
                loadSessionEmotion(currentSession.value.sessionId)
                return
            }
            const payload = JSON.parse(raw)
            const ok = String(payload.code) === '200'
            if (ok && payload.data && payload.data.content) {
                aiMsg.content += payload.data.content
            } else if (!ok) {
                handleError(payload.message || 'AI回复失败')
            }
        },
        onerror: (error) => {
            handleError(error.message || 'AI回复失败')
            throw error
        },
        onclose: () => { loadSessionEmotion(currentSession.value.sessionId) }
    })
}

const handleError = (error) => {
    const aiMessage = messages.value[messages.value.length - 1]
    if (aiMessage) { aiMessage.content = 'AI回复失败：请重试' }
    isAiTyping.value = false
    ElMessage.error('AI回复失败：请重试')
}
const getSessionPage = () => {
    getSessionList({ pageNum: 1, pageSize: 10 }).then(res => {
        sessionList.value = res.records || []
    })
}
// 历史会话卡片标题：固定文案 + 会话日期（年月日）
const sessionTitleOf = (session) => {
    const raw = session.startedAt || ''
    const m = String(raw).match(/(\d{4})[-/](\d{1,2})[-/](\d{1,2})/)
    if (!m) return '小度AI顾问'
    return `小度AI顾问 · ${m[1]}年${Number(m[2])}月${Number(m[3])}日`
}
const handleSessionClick = (session) => {
    getSessionDetail(session.id).then(res => {
        messages.value = res || []
        scrollToBottom()
    })
    loadSessionEmotion(session.id)
    currentSession.value = {
        sessionId: "session_" + session.id,
        status: 'ACTIVE',
        sessionTitle: session.sessionTitle,
    }
}
const handleDeleteSession = (sessionId) => {
    deleteSession(sessionId).then(res => {
        ElMessage({ message: '删除成功', type: 'success' })
        getSessionPage()
    })
}
const formatMessageContent = (content) => { return content.replace(/\n/g, '<br>') }

onMounted(() => {
    getSessionPage()
    createNewFrontendSession()
})
</script>

<style scoped lang="scss">
.consultation-container {
    margin: 0 auto;
    width: 1200px;
    padding: 16px;
    // 高度固定：消息再多也不撑高整页；同时不低于改动前的实际显示高度
    height: max(calc(100vh - 285px), 787px);
    display: flex; flex-direction: column; gap: 16px;
    background: linear-gradient(135deg, #0b0d1f 0%, #131035 50%, #0a1f3d 100%);
    position: relative;

    &::before {
        content: ''; position: absolute; inset: 0;
        background-image:
            linear-gradient(rgba(139, 92, 246, 0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(56, 189, 248, 0.04) 1px, transparent 1px);
        background-size: 50px 50px; pointer-events: none;
    }

    // ========== 顶部舞台式聊天头 ==========
    .stage-header {
        position: relative; z-index: 2;
        display: flex; align-items: center; justify-content: space-between;
        gap: 20px;
        background: linear-gradient(135deg, rgba(30, 27, 75, 0.75) 0%, rgba(15, 23, 42, 0.85) 100%);
        border-radius: 22px; padding: 18px 24px;
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(139, 92, 246, 0.2);
        backdrop-filter: blur(20px);

        .stage-left {
            display: flex; align-items: center; gap: 18px;

            .ai-avatar-wrap {
                position: relative; width: 76px; height: 76px;
                display: flex; align-items: center; justify-content: center;

                .ai-ring {
                    position: absolute; border-radius: 50%;
                    border: 1px solid rgba(139, 92, 246, 0.4);
                    animation: rotate 18s linear infinite;
                    &-1 { width: 76px; height: 76px; border-style: dashed; }
                    &-2 { width: 60px; height: 60px; border-color: rgba(34, 211, 238, 0.5); animation-direction: reverse; animation-duration: 12s; }
                }
                .ai-avatar {
                    width: 48px; height: 48px;
                    background: linear-gradient(135deg, #22d3ee 0%, #6366f1 100%);
                    border-radius: 50%;
                    display: flex; align-items: center; justify-content: center;
                    animation: aiBreathe 3.5s ease-in-out infinite;
                    box-shadow: 0 0 20px rgba(99, 102, 241, 0.5), 0 0 40px rgba(34, 211, 238, 0.3);
                }
                .ai-pulse {
                    position: absolute; width: 70px; height: 70px;
                    border-radius: 50%;
                    background: radial-gradient(circle, rgba(139, 92, 246, 0.3), transparent 70%);
                    animation: pulseRing 2.8s ease-out infinite; pointer-events: none;
                }
            }

            .ai-meta {
                .ai-title {
                    font-size: 20px; font-weight: 800; letter-spacing: 2px; margin: 0 0 6px;
                    background: linear-gradient(135deg, #a5b4fc 0%, #67e8f9 100%);
                    -webkit-background-clip: text; -webkit-text-fill-color: transparent;
                }
                .ai-status {
                    font-size: 12px; color: #94a3b8; display: flex; align-items: center; gap: 6px;
                    .dot {
                        width: 6px; height: 6px; background: #34d399; border-radius: 50%;
                        box-shadow: 0 0 8px #34d399; animation: onlinePulse 1.8s ease-in-out infinite;
                    }
                }
            }
        }

        .stage-center {
            display: flex; align-items: center; gap: 20px;

            .emotion-ring {
                position: relative; width: 72px; height: 72px;

                svg { width: 100%; height: 100%; transform: rotate(-90deg); }
                .ring-bg { fill: none; stroke: rgba(139, 92, 246, 0.18); stroke-width: 6; }
                .ring-fg {
                    fill: none; stroke-width: 6; stroke-linecap: round;
                    stroke: url(#grad1);
                    stroke: #6366f1;
                    transition: stroke-dashoffset .6s ease;
                }
                &.ring-warn .ring-fg { stroke: #f59e0b; }

                .ring-label {
                    position: absolute; inset: 0;
                    display: flex; flex-direction: column; align-items: center; justify-content: center;
                    .ring-score { font-size: 18px; font-weight: 700; color: #a5b4fc; line-height: 1; }
                    .ring-name  { font-size: 10px; color: #94a3b8; margin-top: 2px; letter-spacing: 1px; }
                }
            }

            .emotion-risk {
                display: flex; flex-direction: column; gap: 8px; align-items: flex-start;
                .risk-tag {
                    font-size: 12px; font-weight: 600; padding: 3px 12px; border-radius: 999px;
                    letter-spacing: 1px;
                    &.risk-0 { background: rgba(52, 211, 153, 0.15); color: #6ee7b7; border: 1px solid rgba(52, 211, 153, 0.4); }
                    &.risk-1 { background: rgba(99, 102, 241, 0.15); color: #a5b4fc; border: 1px solid rgba(99, 102, 241, 0.4); }
                    &.risk-2 { background: rgba(245, 158, 11, 0.15); color: #fcd34d; border: 1px solid rgba(245, 158, 11, 0.4); }
                    &.risk-3 { background: rgba(239, 68, 68, 0.15); color: #fca5a5; border: 1px solid rgba(239, 68, 68, 0.4); }
                }
                .intensity-dots {
                    .dot {
                        display: inline-block; width: 8px; height: 8px; border-radius: 50%;
                        background: rgba(148, 163, 184, 0.3); margin-right: 4px; transition: all .3s ease;
                        &.active {
                            background: linear-gradient(135deg, #a78bfa, #22d3ee);
                            transform: scale(1.3);
                            box-shadow: 0 0 10px rgba(167, 139, 250, 0.6);
                        }
                    }
                }
            }
        }

        .stage-right {
            .btn-new {
                border-radius: 12px !important; border: 1px solid rgba(139, 92, 246, 0.4) !important;
                background: rgba(99, 102, 241, 0.15) !important; color: #c4b5fd !important;
                font-weight: 500 !important; letter-spacing: 1px;
                backdrop-filter: blur(10px);
                &:hover {
                    background: rgba(99, 102, 241, 0.3) !important; color: #fff !important;
                    border-color: #a78bfa !important; transform: translateY(-2px);
                    box-shadow: 0 8px 20px rgba(99, 102, 241, 0.3);
                }
            }
        }
    }

    // ========== 全宽聊天消息区 ==========
    .chat-stage {
        position: relative; z-index: 2;
        flex: 1; min-height: 0;
        background: linear-gradient(135deg, rgba(15, 23, 42, 0.88) 0%, rgba(30, 27, 75, 0.82) 100%);
        border-radius: 22px;
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.45), 0 0 0 1px rgba(139, 92, 246, 0.2);
        backdrop-filter: blur(20px);
        overflow: hidden;
        display: flex; flex-direction: column;

        .chat-messages {
            flex: 1; min-height: 0; overflow-y: auto; padding: 28px 32px;
            display: flex; flex-direction: column; gap: 18px;

            &::-webkit-scrollbar { width: 5px; }
            &::-webkit-scrollbar-thumb { background: rgba(139, 92, 246, 0.3); border-radius: 3px; }

            .message-item { display: flex; align-items: flex-start; gap: 12px;
                .message-avatar { width: 36px; height: 36px; border-radius: 50%; flex-shrink: 0; display: flex; align-items: center; justify-content: center; }
                .message-name { font-size: 12px; color: #94a3b8; font-weight: 500; margin-bottom: 6px; letter-spacing: .5px; }

                &.ai-message {
                    .message-avatar {
                        background: linear-gradient(135deg, #22d3ee, #6366f1);
                        box-shadow: 0 0 14px rgba(99, 102, 241, 0.5);
                    }
                    .message-bubble {
                        background: linear-gradient(135deg, rgba(30, 27, 75, 0.95), rgba(15, 23, 42, 0.9));
                        border-radius: 6px 18px 18px 18px; padding: 14px 18px; color: #e2e8f0;
                        border: 1px solid rgba(139, 92, 246, 0.3);
                        border-left: 3px solid #6366f1;
                        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3);
                        max-width: 720px;
                    }
                }
                &.user-message {
                    flex-direction: row-reverse;
                    .message-avatar { background: linear-gradient(135deg, #475569, #334155); }
                    .message-content { display: flex; flex-direction: column; align-items: flex-end; }
                    .message-bubble {
                        background: linear-gradient(135deg, #6366f1, #4f46e5);
                        border-radius: 18px 6px 18px 18px; padding: 14px 18px; color: white;
                        box-shadow: 0 4px 16px rgba(99, 102, 241, 0.3);
                        max-width: 720px;
                    }
                }
                .message-content {
                    .message-bubble { animation: fadeInUp 0.4s ease-out;
                        .typing-indicator { display: flex; gap: 4px; padding: 4px 0;
                            .typing-dot { width: 8px; height: 8px; background: #6366f1; border-radius: 50%; animation: typingBounce 1.5s ease-in-out infinite;
                                &:nth-child(2) { animation-delay: 0.2s; } &:nth-child(3) { animation-delay: 0.4s; } }
                        }
                        .error-message { background: linear-gradient(135deg, rgba(239, 68, 68, 0.2), rgba(239, 68, 68, 0.1)); border: 1px solid rgba(239, 68, 68, 0.5); border-radius: 12px; padding: 12px 16px; color: #fecaca; font-weight: 500; }
                    }
                    .message-time { font-size: 11px; color: #64748b; margin-top: 4px; }
                }
            }
        }
    }

    // ========== 底部 Dock：输入 + 横向会话 ==========
    .bottom-dock {
        position: relative; z-index: 2;
        background: linear-gradient(135deg, rgba(30, 27, 75, 0.75) 0%, rgba(15, 23, 42, 0.88) 100%);
        border-radius: 22px; padding: 16px 20px;
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(139, 92, 246, 0.2);
        backdrop-filter: blur(20px);
        display: flex; flex-direction: column; gap: 14px;

        .chat-input {
            display: flex; flex-direction: column; gap: 10px;

            .input-wrap {
                :deep(.el-textarea__inner) {
                    background: rgba(30, 41, 59, 0.8) !important;
                    border: 1px solid rgba(139, 92, 246, 0.25) !important;
                    border-radius: 14px !important;
                    color: #e2e8f0 !important;
                    box-shadow: none !important; resize: none;
                    &:focus { border-color: #6366f1 !important; box-shadow: 0 0 0 2px rgba(99, 102, 241, 0.2) !important; }
                    &::placeholder { color: #64748b; }
                }
            }
            .input-tools {
                display: flex; align-items: center; justify-content: space-between;
                .hint, .counter { font-size: 11px; color: #64748b; }
                .send-btn {
                    border-radius: 12px !important; border: none !important;
                    background: linear-gradient(135deg, #22d3ee 0%, #6366f1 100%) !important;
                    box-shadow: 0 6px 20px rgba(99, 102, 241, 0.5); font-weight: 600 !important;
                    &:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 10px 28px rgba(99, 102, 241, 0.6) !important; }
                }
            }
        }

        .session-tabs {
            border-top: 1px solid rgba(139, 92, 246, 0.15); padding-top: 12px;
            display: flex; align-items: center; gap: 14px;

            .tabs-label {
                font-size: 11px; color: #64748b; letter-spacing: 1px; flex-shrink: 0;
                writing-mode: vertical-rl;
            }
            .tabs-scroll {
                display: flex; gap: 10px; overflow-x: auto; padding-bottom: 4px; flex: 1;
                &::-webkit-scrollbar { height: 3px; }
                &::-webkit-scrollbar-thumb { background: rgba(139, 92, 246, 0.3); border-radius: 2px; }

                .session-tab {
                    position: relative; flex-shrink: 0;
                    padding: 10px 36px 10px 14px;
                    background: rgba(15, 23, 42, 0.5);
                    border: 1px solid rgba(139, 92, 246, 0.2);
                    border-radius: 12px; cursor: pointer;
                    transition: all .3s ease; min-width: 160px; max-width: 220px;

                    .tab-title {
                        font-size: 12px; font-weight: 500; color: #c4b5fd; margin-bottom: 4px;
                        white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
                    }
                    .tab-meta {
                        font-size: 10px; color: #64748b;
                        display: flex; gap: 8px;
                    }
                    .tab-delete {
                        position: absolute; top: 8px; right: 8px;
                        font-size: 12px; color: #64748b;
                        &:hover { color: #ef4444; }
                    }

                    &:hover {
                        border-color: rgba(139, 92, 246, 0.5);
                        background: rgba(99, 102, 241, 0.12);
                        transform: translateY(-2px);
                    }
                    &.active {
                        border-color: #22d3ee;
                        background: rgba(34, 211, 238, 0.12);
                        box-shadow: 0 0 20px rgba(34, 211, 238, 0.2);
                        .tab-title { color: #67e8f9; }
                    }
                }
            }
        }
    }

    // ========== 右下角浮动 AI 建议卡 ==========
    .float-suggest {
        position: fixed; bottom: 90px; right: 30px; z-index: 99;
        width: 280px;
        background: linear-gradient(135deg, rgba(30, 27, 75, 0.95) 0%, rgba(15, 23, 42, 0.95) 100%);
        border: 1px solid rgba(139, 92, 246, 0.35);
        border-radius: 18px; padding: 16px;
        box-shadow: 0 12px 40px rgba(0, 0, 0, 0.5), 0 0 30px rgba(139, 92, 246, 0.15);
        backdrop-filter: blur(20px);

        .float-header {
            display: flex; align-items: center; gap: 8px; margin-bottom: 10px;
            padding-bottom: 10px; border-bottom: 1px solid rgba(139, 92, 246, 0.15);
            .float-icon { font-size: 16px; }
            .float-title { font-size: 13px; font-weight: 700; color: #a78bfa; letter-spacing: 1px; }
        }
        .float-body { font-size: 13px; color: #e2e8f0; line-height: 1.6; margin-bottom: 10px; }
        .risk-warn {
            background: rgba(239, 68, 68, 0.15); color: #fca5a5;
            padding: 8px 10px; border-radius: 10px; font-weight: 500;
            border: 1px solid rgba(239, 68, 68, 0.3);
        }
        .float-actions {
            .act-label { font-size: 11px; color: #67e8f9; margin-bottom: 6px; letter-spacing: 1px; }
            .act-list { display: flex; flex-wrap: wrap; gap: 6px; }
            .act-chip {
                font-size: 11px; padding: 4px 10px;
                background: rgba(99, 102, 241, 0.15);
                border: 1px solid rgba(139, 92, 246, 0.3);
                border-radius: 999px; color: #c4b5fd;
            }
        }
    }

    .float-fade-enter-active, .float-fade-leave-active { transition: all .4s ease; }
    .float-fade-enter-from, .float-fade-leave-to { opacity: 0; transform: translateY(20px); }
}

@keyframes rotate { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
@keyframes aiBreathe { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.06); } }
@keyframes pulseRing { 0% { transform: scale(0.9); opacity: 0.7; } 100% { transform: scale(1.5); opacity: 0; } }
@keyframes onlinePulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
@keyframes typingBounce { 0%, 60%, 100% { transform: translateY(0); } 30% { transform: translateY(-6px); } }
@keyframes fadeInUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
</style>
