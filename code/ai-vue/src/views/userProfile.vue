<template>
    <div class="profile-page">
        <!-- 顶部横幅 -->
        <div class="page-hero">
            <div class="hero-bg"></div>
            <div class="hero-inner">
                <div class="hero-left">
                    <div class="avatar-box">
                        <el-upload class="avatar-upload" action="#" accept="image/*" :show-file-list="false"
                            :before-upload="beforeAvatarUpload" :http-request="handleAvatarUpload">
                            <el-avatar :src="avatarUrl" :size="72" />
                            <div class="avatar-mask" :class="{ 'is-uploading': avatarUploading }" v-loading="avatarUploading">
                                <el-icon v-if="!avatarUploading"><Camera /></el-icon>
                                <span v-if="!avatarUploading">点击更换头像</span>
                            </div>
                        </el-upload>
                        <div class="avatar-ring"></div>
                    </div>
                    <div class="hero-text">
                        <h1>{{ userInfo.nickname || userInfo.username }}</h1>
                        <div class="hero-tags">
                            <span class="tag-dot"></span>
                            <span class="hero-role">普通用户</span>
                            <span class="hero-sep">·</span>
                            <span class="hero-email">{{ userInfo.email || '未绑定邮箱' }}</span>
                        </div>
                    </div>
                </div>
                <div class="hero-right">
                    <div class="stat-card">
                        <div class="stat-num">{{ sessionList.length }}</div>
                        <div class="stat-label">次对话</div>
                    </div>
                </div>
            </div>
        </div>

        <div class="page-body">
            <!-- 个人信息 -->
            <div class="info-card">
                <div class="card-head">
                    <span class="card-emoji">👤</span>
                    <span class="card-title">基本信息</span>
                    <div class="head-actions">
                        <el-button class="edit-btn" @click="openProfileDialog">
                            <el-icon><Edit /></el-icon>
                            修改个人信息
                        </el-button>
                        <el-button class="edit-btn" @click="openPasswordDialog">
                            <el-icon><Lock /></el-icon>
                            修改密码
                        </el-button>
                    </div>
                </div>
                <div class="info-grid">
                    <div class="info-item">
                        <span class="info-label">用户名</span>
                        <span class="info-value">{{ userInfo.username }}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">昵称</span>
                        <span class="info-value">{{ userInfo.nickname || '未填写' }}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">邮箱</span>
                        <span class="info-value">{{ userInfo.email || '未填写' }}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">手机号</span>
                        <span class="info-value">{{ userInfo.phone || '未填写' }}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">性别</span>
                        <span class="info-value">{{ userInfo.gender === 1 ? '男' : userInfo.gender === 2 ? '女' : '未选择' }}</span>
                    </div>
                </div>
            </div>

            <!-- 我的收藏 -->
            <div class="favorite-card">
                <div class="card-head">
                    <span class="card-emoji">⭐</span>
                    <span class="card-title">我的收藏</span>
                    <el-button class="refresh-btn" @click="loadFavorites">
                        <el-icon><Refresh /></el-icon>
                        刷新
                    </el-button>
                </div>

                <div v-loading="favoriteLoading" class="favorite-wrap">
                    <el-empty v-if="!favoriteLoading && favoriteList.length === 0"
                        description="暂无收藏，去心理新知看看感兴趣的文章吧" />
                    <div v-else class="favorite-list">
                        <div v-for="item in favoriteList" :key="item.id" class="favorite-item"
                            @click="viewArticle(item.articleId)">
                            <div class="favorite-main">
                                <div class="favorite-title">
                                    <el-icon><Star /></el-icon>
                                    <span>{{ item.title }}</span>
                                </div>
                                <div class="favorite-preview">{{ item.summary || '暂无摘要' }}</div>
                            </div>
                            <div class="favorite-meta">
                                <span class="meta-item">
                                    <el-icon><Clock /></el-icon>
                                    {{ formatFavoritedAt(item.favoritedAt) }}
                                </span>
                                <span class="meta-item" v-if="item.categoryName">{{ item.categoryName }}</span>
                            </div>
                            <el-button class="delete-btn" text @click.stop="deleteFavorite(item)">
                                <el-icon><Delete /></el-icon>
                                取消收藏
                            </el-button>
                        </div>
                    </div>
                    <div class="pagination-area" v-if="favoriteTotal > favoritePageSize">
                        <el-pagination background layout="prev, pager, next" :total="favoriteTotal"
                            :page-size="favoritePageSize" :current-page="favoritePageNum"
                            @current-change="handleFavoritePageChange" />
                    </div>
                </div>
            </div>

            <!-- 历史对话记录 -->
            <div class="history-card">
                <div class="card-head">
                    <span class="card-emoji">💬</span>
                    <span class="card-title">历史对话记录</span>
                    <el-button class="refresh-btn" @click="loadSessions">
                        <el-icon><Refresh /></el-icon>
                        刷新
                    </el-button>
                </div>

                <div v-loading="sessionLoading" class="session-wrap">
                    <el-empty v-if="!sessionLoading && sessionList.length === 0" description="暂无对话记录，去 AI 咨询开始一段对话吧" />
                    <div v-else class="session-list">
                        <div v-for="session in sessionList" :key="session.id" class="session-item"
                            @click="viewSessionDetail(session)">
                            <div class="session-main">
                                <div class="session-title">
                                    <el-icon><ChatRound /></el-icon>
                                    <span>{{ sessionTitleOf(session) }}</span>
                                </div>
                                <div class="session-preview">{{ session.lastMessageContent || '暂无消息' }}</div>
                            </div>
                            <div class="session-meta">
                                <span class="meta-item">
                                    <el-icon><Clock /></el-icon>
                                    {{ session.startedAt }}
                                </span>
                                <span class="meta-item">
                                    <el-icon><ChatDotRound /></el-icon>
                                    {{ session.messageCount || 0 }} 条消息
                                </span>
                                <span class="meta-item">
                                    <el-icon><Timer /></el-icon>
                                    {{ session.durationMinutes || 0 }} 分钟
                                </span>
                            </div>
                            <el-icon class="arrow-icon"><Right /></el-icon>
                        </div>
                    </div>
                    <div class="pagination-area" v-if="total > pageSize">
                        <el-pagination background layout="prev, pager, next" :total="total"
                            :page-size="pageSize" :current-page="pageNum" @current-change="handlePageChange" />
                    </div>
                </div>
            </div>
        </div>

        <!-- 修改个人信息 -->
        <el-dialog v-model="profileDialogVisible" title="修改个人信息" width="480px" class="profile-dialog"
            :close-on-click-modal="false">
            <el-form ref="profileFormRef" :model="profileForm" :rules="profileRules" label-width="80px">
                <el-form-item label="用户名">
                    <el-input :model-value="userInfo.username" disabled />
                </el-form-item>
                <el-form-item label="昵称" prop="nickname">
                    <el-input v-model="profileForm.nickname" maxlength="50" placeholder="请输入昵称" />
                </el-form-item>
                <el-form-item label="邮箱" prop="email">
                    <el-input v-model="profileForm.email" placeholder="请输入邮箱" />
                </el-form-item>
                <el-form-item label="手机号" prop="phone">
                    <el-input v-model="profileForm.phone" maxlength="11" placeholder="请输入手机号" />
                </el-form-item>
                <el-form-item label="性别">
                    <el-radio-group v-model="profileForm.gender">
                        <el-radio :value="1">男</el-radio>
                        <el-radio :value="2">女</el-radio>
                        <el-radio :value="0">保密</el-radio>
                    </el-radio-group>
                </el-form-item>
                <el-form-item label="生日">
                    <el-date-picker v-model="profileForm.birthday" type="date" value-format="YYYY-MM-DD"
                        placeholder="请选择生日" style="width: 100%" />
                </el-form-item>
            </el-form>
            <template #footer>
                <el-button class="dialog-btn" @click="profileDialogVisible = false">取消</el-button>
                <el-button class="dialog-btn primary" :loading="profileSubmitting" @click="submitProfile">保存</el-button>
            </template>
        </el-dialog>

        <!-- 修改密码 -->
        <el-dialog v-model="passwordDialogVisible" title="修改密码" width="420px" class="profile-dialog"
            :close-on-click-modal="false">
            <el-form ref="passwordFormRef" :model="passwordForm" :rules="passwordRules" label-width="90px">
                <el-form-item label="新密码" prop="newPassword">
                    <el-input v-model="passwordForm.newPassword" type="password" show-password
                        placeholder="请输入新密码" />
                </el-form-item>
                <el-form-item label="确认密码" prop="confirmPassword">
                    <el-input v-model="passwordForm.confirmPassword" type="password" show-password
                        placeholder="请再次输入新密码" />
                </el-form-item>
            </el-form>
            <template #footer>
                <el-button class="dialog-btn" @click="passwordDialogVisible = false">取消</el-button>
                <el-button class="dialog-btn primary" :loading="passwordSubmitting"
                    @click="submitPassword">确认修改</el-button>
            </template>
        </el-dialog>
    </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import dayjs from 'dayjs'
import { Refresh, ChatRound, Clock, ChatDotRound, Timer, Right, Edit, Lock, Camera, Star, Delete } from '@element-plus/icons-vue'
import { getSessionList, getFavoriteList, removeFavorite, updateProfile, updatePassword, uploadAvatar } from '@/api/frontend'
import { fileBaseUrl } from '@/config/index.js'

const router = useRouter()

// 从登录时保存的用户信息中获取当前登录用户（路由守卫已保证存在）
const userInfo = reactive(JSON.parse(localStorage.getItem('userInfo') || '{}'))
const defaultAvatar = new URL('@/assets/images/user.jpg', import.meta.url).href
// 头像：相对路径需拼接文件服务地址（兼容旧数据里无法访问的路径）
const resolveAvatar = (path) => {
    if (!path) return defaultAvatar
    if (path.startsWith('http')) return path
    if (!path.startsWith('/uploads')) return defaultAvatar
    return fileBaseUrl + path
}
const avatarUrl = computed(() => resolveAvatar(userInfo.avatar))

// 历史对话记录
const sessionList = ref([])
const sessionLoading = ref(false)
const pageNum = ref(1)
const pageSize = 8
const total = ref(0)

// 历史记录标题：固定文案 + 会话日期（年月日）
const sessionTitleOf = (session) => {
    const m = String(session.startedAt || '').match(/(\d{4})[-/](\d{1,2})[-/](\d{1,2})/)
    if (!m) return '小度AI顾问'
    return `小度AI顾问 · ${m[1]}年${Number(m[2])}月${Number(m[3])}日`
}

const loadSessions = () => {
    sessionLoading.value = true
    getSessionList({
        pageNum: pageNum.value,
        pageSize,
    }).then(res => {
        sessionList.value = res.records || []
        total.value = res.total || 0
    }).finally(() => {
        sessionLoading.value = false
    })
}

const handlePageChange = (page) => {
    pageNum.value = page
    loadSessions()
}

const viewSessionDetail = (session) => {
    router.push(`/userInfo/session/${session.id}`)
}

// ================= 我的收藏 =================
const favoriteList = ref([])
const favoriteLoading = ref(false)
const favoritePageNum = ref(1)
const favoritePageSize = 5
const favoriteTotal = ref(0)

const loadFavorites = () => {
    favoriteLoading.value = true
    getFavoriteList({
        currentPage: favoritePageNum.value,
        size: favoritePageSize
    }).then(res => {
        favoriteList.value = res.records || []
        favoriteTotal.value = res.total || 0
    }).finally(() => {
        favoriteLoading.value = false
    })
}

const handleFavoritePageChange = (page) => {
    favoritePageNum.value = page
    loadFavorites()
}

const viewArticle = (articleId) => {
    router.push(`/knowledge/article/${articleId}`)
}

// 收藏时间：精确到年月日时分
const formatFavoritedAt = (time) => {
    return time ? dayjs(time).format('YYYY-MM-DD HH:mm') : '-'
}

const deleteFavorite = (item) => {
    ElMessageBox.confirm(`确定取消收藏《${item.title}》吗？`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
    }).then(() => {
        removeFavorite(item.articleId).then(() => {
            ElMessage.success('已取消收藏')
            // 当前页只有一条时回退上一页
            if (favoriteList.value.length === 1 && favoritePageNum.value > 1) {
                favoritePageNum.value -= 1
            }
            loadFavorites()
        })
    }).catch(() => {})
}

// ================= 修改个人信息 =================
const profileDialogVisible = ref(false)
const profileFormRef = ref()
const profileSubmitting = ref(false)
const profileForm = reactive({
    nickname: '',
    email: '',
    phone: '',
    gender: 0,
    birthday: ''
})
const profileRules = {
    email: [
        { required: true, message: '请输入邮箱', trigger: 'blur' },
        { type: 'email', message: '邮箱格式不正确', trigger: 'blur' }
    ],
    phone: [
        { pattern: /^1[3-9]\d{9}$/, message: '手机号格式不正确', trigger: 'blur' }
    ],
    nickname: [
        { max: 50, message: '昵称最多50个字符', trigger: 'blur' }
    ]
}

const openProfileDialog = () => {
    profileForm.nickname = userInfo.nickname || ''
    profileForm.email = userInfo.email || ''
    profileForm.phone = userInfo.phone || ''
    profileForm.gender = typeof userInfo.gender === 'number' ? userInfo.gender : 0
    profileForm.birthday = userInfo.birthday || ''
    profileDialogVisible.value = true
}

// 更新本地缓存的用户信息，保持页面展示同步
const syncLocalUser = (data) => {
    Object.assign(userInfo, data)
    localStorage.setItem('userInfo', JSON.stringify(userInfo))
    // 通知布局组件刷新顶部头像/昵称
    window.dispatchEvent(new Event('user-updated'))
}

// ================= 头像上传（点击头像直接更换） =================
const avatarUploading = ref(false)

// 当前用户信息转成修改接口要求的字段
const currentProfilePayload = (extra = {}) => ({
    nickname: userInfo.nickname || '',
    email: userInfo.email || '',
    phone: userInfo.phone || '',
    gender: typeof userInfo.gender === 'number' ? userInfo.gender : 0,
    birthday: userInfo.birthday || null,
    avatar: userInfo.avatar || null,
    ...extra
})

const beforeAvatarUpload = (file) => {
    const isImage = file.type.startsWith('image/')
    const isLt5M = file.size / 1024 / 1024 < 5
    if (!isImage) {
        ElMessage.error('只能上传图片文件')
        return false
    }
    if (!isLt5M) {
        ElMessage.error('头像大小不能超过5MB')
        return false
    }
    return true
}

const handleAvatarUpload = async ({ file }) => {
    if (!beforeAvatarUpload(file)) return
    avatarUploading.value = true
    try {
        const res = await uploadAvatar(file, userInfo.id)
        const updated = await updateProfile(currentProfilePayload({ avatar: res.filePath }))
        syncLocalUser(updated || { avatar: res.filePath })
        ElMessage.success('头像更新成功')
    } finally {
        avatarUploading.value = false
    }
}

const submitProfile = () => {
    profileFormRef.value.validate((valid) => {
        if (!valid) return
        profileSubmitting.value = true
        updateProfile({
            nickname: profileForm.nickname,
            email: profileForm.email,
            phone: profileForm.phone || null,
            gender: profileForm.gender,
            birthday: profileForm.birthday || null,
            avatar: userInfo.avatar || null
        }).then(res => {
            syncLocalUser(res || {})
            ElMessage.success('个人信息修改成功')
            profileDialogVisible.value = false
        }).finally(() => {
            profileSubmitting.value = false
        })
    })
}

// ================= 修改密码 =================
const passwordDialogVisible = ref(false)
const passwordFormRef = ref()
const passwordSubmitting = ref(false)
const passwordForm = reactive({
    newPassword: '',
    confirmPassword: ''
})
const validateConfirm = (rule, value, callback) => {
    if (!value) {
        callback(new Error('请再次输入新密码'))
    } else if (value !== passwordForm.newPassword) {
        callback(new Error('两次输入的密码不一致'))
    } else {
        callback()
    }
}
const passwordRules = {
    newPassword: [
        { required: true, message: '请输入新密码', trigger: 'blur' },
        { min: 6, max: 20, message: '密码长度必须在6到20之间', trigger: 'blur' }
    ],
    confirmPassword: [
        { required: true, validator: validateConfirm, trigger: 'blur' }
    ]
}

const openPasswordDialog = () => {
    passwordForm.newPassword = ''
    passwordForm.confirmPassword = ''
    passwordDialogVisible.value = true
}

const submitPassword = () => {
    passwordFormRef.value.validate((valid) => {
        if (!valid) return
        passwordSubmitting.value = true
        updatePassword({
            newPassword: passwordForm.newPassword,
            confirmPassword: passwordForm.confirmPassword
        }).then(() => {
            ElMessage.success('密码修改成功，请牢记新密码')
            passwordDialogVisible.value = false
        }).finally(() => {
            passwordSubmitting.value = false
        })
    })
}

onMounted(() => {
    loadSessions()
    loadFavorites()
})
</script>

<style scoped lang="scss">
.profile-page {
    min-height: calc(100vh - 190px);
    background: linear-gradient(135deg, #0b0d1f 0%, #131035 50%, #0a1f3d 100%);
    position: relative;
    padding-bottom: 32px;

    &::before {
        content: ''; position: absolute; inset: 0;
        background-image:
            linear-gradient(rgba(139, 92, 246, 0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(56, 189, 248, 0.04) 1px, transparent 1px);
        background-size: 50px 50px; pointer-events: none;
    }

    // 顶部横幅
    .page-hero {
        position: relative;
        background: linear-gradient(135deg, rgba(30, 27, 75, 0.7) 0%, rgba(15, 23, 42, 0.85) 100%);
        border-bottom: 1px solid rgba(139, 92, 246, 0.2);
        overflow: hidden;

        .hero-bg {
            position: absolute; inset: 0;
            background: radial-gradient(circle at 25% 50%, rgba(139, 92, 246, 0.25), transparent 60%),
                        radial-gradient(circle at 80% 30%, rgba(34, 211, 238, 0.18), transparent 50%);
        }
        .hero-inner {
            position: relative; z-index: 2;
            max-width: 1100px; margin: 0 auto;
            padding: 28px 32px;
            display: flex; justify-content: space-between; align-items: center;
        }

        .hero-left { display: flex; align-items: center; gap: 20px;
            .avatar-box {
                position: relative; width: 80px; height: 80px;
                display: flex; align-items: center; justify-content: center;
                .el-avatar { border: 3px solid rgba(139, 92, 246, 0.5); }
                .avatar-upload {
                    position: relative;
                    display: block;
                    cursor: pointer;
                    border-radius: 50%;

                    :deep(.el-upload) { display: block; }

                    .avatar-mask {
                        position: absolute; inset: 0;
                        border-radius: 50%;
                        display: flex; flex-direction: column;
                        align-items: center; justify-content: center;
                        gap: 2px;
                        background: rgba(15, 23, 42, 0.62);
                        color: #e2e8f0;
                        font-size: 10px; letter-spacing: .5px;
                        opacity: 0;
                        transition: opacity .25s ease;

                        &.is-uploading { opacity: 1; }
                    }

                    &:hover .avatar-mask { opacity: 1; }
                }
                .avatar-ring {
                    position: absolute; inset: -4px; border-radius: 50%;
                    background: linear-gradient(135deg, #8b5cf6, #22d3ee);
                    z-index: -1; opacity: 0.5;
                    animation: ringPulse 3s ease-in-out infinite;
                }
            }
            h1 {
                margin: 0; font-size: 24px; font-weight: 800; letter-spacing: 1px;
                background: linear-gradient(135deg, #a78bfa 0%, #22d3ee 100%);
                -webkit-background-clip: text; -webkit-text-fill-color: transparent;
            }
            .hero-tags {
                display: flex; align-items: center; gap: 6px; margin-top: 8px;
                .tag-dot {
                    width: 7px; height: 7px; border-radius: 50%;
                    background: #34d399; box-shadow: 0 0 8px #34d399;
                }
                .hero-role { font-size: 13px; color: #34d399; font-weight: 600; }
                .hero-sep { color: #475569; }
                .hero-email { font-size: 13px; color: #94a3b8; }
            }
        }

        .hero-right {
            .stat-card {
                background: rgba(15, 23, 42, 0.6);
                border: 1px solid rgba(139, 92, 246, 0.25);
                border-radius: 14px; padding: 10px 22px; text-align: center;
                backdrop-filter: blur(10px);
                .stat-num { font-size: 28px; font-weight: 800; color: #a78bfa; }
                .stat-label { font-size: 12px; color: #64748b; letter-spacing: 1px; margin-top: 2px; }
            }
        }
    }

    .page-body {
        position: relative; z-index: 2;
        max-width: 1100px; margin: 0 auto;
        padding: 28px 32px 0;
        display: flex; flex-direction: column; gap: 24px;
    }

    // 通用卡片
    .info-card, .favorite-card, .history-card {
        background: linear-gradient(135deg, rgba(30, 27, 75, 0.72) 0%, rgba(15, 23, 42, 0.85) 100%);
        border: 1px solid rgba(139, 92, 246, 0.18);
        border-radius: 20px; padding: 22px;
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
        backdrop-filter: blur(16px);
    }

    .card-head {
        display: flex; align-items: center; gap: 8px;
        margin-bottom: 18px;
        .card-emoji { font-size: 18px; }
        .card-title { font-size: 15px; font-weight: 700; color: #a78bfa; letter-spacing: 1px; }
        .head-actions {
            margin-left: auto;
            display: flex; gap: 10px;
            .edit-btn {
                background: rgba(99, 102, 241, 0.12) !important;
                border: 1px solid rgba(139, 92, 246, 0.3) !important;
                color: #c4b5fd !important; font-size: 12px !important;
                border-radius: 8px !important;
                &:hover { background: rgba(99, 102, 241, 0.22) !important; color: #fff !important; }
            }
        }
        .refresh-btn {
            margin-left: auto;
            background: rgba(99, 102, 241, 0.12) !important;
            border: 1px solid rgba(139, 92, 246, 0.3) !important;
            color: #c4b5fd !important; font-size: 12px !important;
            border-radius: 8px !important;
            &:hover { background: rgba(99, 102, 241, 0.22) !important; color: #fff !important; }
        }
    }

    // 个人信息
    .info-grid {
        display: grid; grid-template-columns: repeat(2, 1fr); gap: 14px;
        .info-item {
            display: flex; flex-direction: column; gap: 6px;
            padding: 12px 16px;
            background: rgba(15, 23, 42, 0.4);
            border: 1px solid rgba(139, 92, 246, 0.12);
            border-radius: 12px;
            .info-label { font-size: 12px; color: #64748b; letter-spacing: 1px; }
            .info-value { font-size: 15px; color: #e2e8f0; font-weight: 500; }
        }
    }

    // 弹窗：暗色玻璃拟态，与页面主题保持一致
    :deep(.profile-dialog) {
        background: linear-gradient(135deg, rgba(30, 27, 75, 0.98) 0%, rgba(15, 23, 42, 0.98) 100%);
        border: 1px solid rgba(139, 92, 246, 0.3);
        border-radius: 20px;
        box-shadow: 0 24px 60px rgba(0, 0, 0, 0.55);
        overflow: hidden;

        .el-dialog__header {
            margin-right: 0;
            padding: 18px 24px;
            border-bottom: 1px solid rgba(139, 92, 246, 0.18);
        }
        .el-dialog__title {
            color: #c4b5fd; font-weight: 700; font-size: 16px; letter-spacing: 1px;
        }
        .el-dialog__headerbtn .el-dialog__close { color: #94a3b8; }
        .el-dialog__body { padding: 22px 24px 8px; }

        .el-form-item__label { color: #94a3b8; font-size: 13px; }

        .el-input__wrapper,
        .el-textarea__inner {
            background: rgba(15, 23, 42, 0.6);
            box-shadow: 0 0 0 1px rgba(139, 92, 246, 0.25) inset;
            border-radius: 10px;
        }
        .el-input__inner { color: #e2e8f0; }
        .el-input__inner::placeholder { color: #64748b; }
        .el-input.is-disabled .el-input__wrapper { background: rgba(15, 23, 42, 0.4); }
        .el-input.is-disabled .el-input__inner { color: #64748b; }
        .el-input__prefix, .el-input__suffix { color: #94a3b8; }

        .el-radio__label { color: #cbd5e1; font-size: 13px; }
        .el-radio__inner { background: rgba(15, 23, 42, 0.6); border-color: rgba(139, 92, 246, 0.45); }

        .el-date-editor.el-input { width: 100%; }

        .el-dialog__footer {
            padding: 8px 24px 20px;
            .dialog-btn {
                border-radius: 10px;
                background: rgba(99, 102, 241, 0.12);
                border: 1px solid rgba(139, 92, 246, 0.3);
                color: #c4b5fd;
                &:hover { background: rgba(99, 102, 241, 0.22); color: #fff; }
            }
            .dialog-btn.primary {
                background: linear-gradient(135deg, #6366f1, #a855f7);
                border: none; color: #fff;
                &:hover { opacity: 0.9; }
            }
        }

        .el-form-item.is-error .el-input__wrapper {
            box-shadow: 0 0 0 1px rgba(248, 113, 113, 0.7) inset;
        }
    }

    // 历史对话
    .session-wrap { min-height: 120px; }
    .session-list { display: flex; flex-direction: column; gap: 10px; }

    .session-item {
        display: flex; align-items: center; gap: 16px;
        padding: 14px 18px;
        background: rgba(15, 23, 42, 0.45);
        border: 1px solid rgba(139, 92, 246, 0.15);
        border-radius: 14px; cursor: pointer;
        transition: all .3s ease;

        &:hover {
            border-color: rgba(34, 211, 238, 0.4);
            background: rgba(34, 211, 238, 0.08);
            transform: translateX(4px);
            .arrow-icon { color: #22d3ee; transform: translateX(4px); }
        }

        .session-main { flex: 1; min-width: 0;
            .session-title {
                display: flex; align-items: center; gap: 8px;
                font-size: 15px; font-weight: 600; color: #f1f5f9;
                margin-bottom: 6px;
                .el-icon { color: #a78bfa; }
            }
            .session-preview {
                font-size: 13px; color: #94a3b8; line-height: 1.5;
                overflow: hidden; text-overflow: ellipsis;
                display: -webkit-box; -webkit-line-clamp: 1; -webkit-box-orient: vertical;
            }
        }
        .session-meta {
            display: flex; flex-direction: column; gap: 4px; align-items: flex-end;
            .meta-item {
                display: flex; align-items: center; gap: 4px;
                font-size: 11px; color: #64748b;
            }
        }
        .arrow-icon { color: #475569; font-size: 14px; transition: all .3s ease; }
    }

    // 我的收藏
    .favorite-wrap { min-height: 120px; }
    .favorite-list { display: flex; flex-direction: column; gap: 10px; }

    .favorite-item {
        display: flex; align-items: center; gap: 16px;
        padding: 14px 18px;
        background: rgba(15, 23, 42, 0.45);
        border: 1px solid rgba(139, 92, 246, 0.15);
        border-radius: 14px; cursor: pointer;
        transition: all .3s ease;

        &:hover {
            border-color: rgba(251, 191, 36, 0.4);
            background: rgba(251, 191, 36, 0.07);
            transform: translateX(4px);
        }

        .favorite-main { flex: 1; min-width: 0;
            .favorite-title {
                display: flex; align-items: center; gap: 8px;
                font-size: 15px; font-weight: 600; color: #f1f5f9;
                margin-bottom: 6px;
                .el-icon { color: #fbbf24; }
            }
            .favorite-preview {
                font-size: 13px; color: #94a3b8; line-height: 1.5;
                overflow: hidden; text-overflow: ellipsis;
                display: -webkit-box; -webkit-line-clamp: 1; -webkit-box-orient: vertical;
            }
        }

        .favorite-meta {
            display: flex; flex-direction: column; gap: 4px; align-items: flex-end;
            .meta-item {
                display: flex; align-items: center; gap: 4px;
                font-size: 11px; color: #64748b;
            }
        }

        .delete-btn {
            color: #f87171 !important;
            font-size: 12px !important;
            &:hover { color: #fca5a5 !important; background: rgba(248, 113, 113, 0.12) !important; }
        }
    }

    .pagination-area {
        display: flex; justify-content: center; margin-top: 18px;
        :deep(.el-pager li), :deep(.btn-prev), :deep(.btn-next) {
            background: rgba(30, 27, 75, 0.6) !important;
            border: 1px solid rgba(139, 92, 246, 0.22) !important;
            color: #c4b5fd !important;
            border-radius: 10px !important;
        }
        :deep(.el-pager li.is-active) {
            background: linear-gradient(135deg, #22d3ee, #6366f1) !important;
            color: #fff !important;
        }
    }
}

@keyframes ringPulse {
    0%, 100% { opacity: 0.5; transform: scale(1); }
    50%      { opacity: 0.3; transform: scale(1.08); }
}
</style>
