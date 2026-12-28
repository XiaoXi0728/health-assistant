<template>
  <div class="profile-page">
    <!-- 个人信息 -->
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <span>个人信息</span>
          <div class="header-actions">
            <el-button size="small" @click="openProfileDialog">
              <el-icon><Edit /></el-icon>
              修改个人信息
            </el-button>
            <el-button size="small" @click="openPasswordDialog">
              <el-icon><Lock /></el-icon>
              修改密码
            </el-button>
          </div>
        </div>
      </template>
      <div class="content">
        <div class="avatar-area">
          <el-upload class="avatar-upload" action="#" accept="image/*" :show-file-list="false"
            :before-upload="beforeAvatarUpload" :http-request="handleAvatarUpload">
            <el-avatar :src="avatarUrl" size="90">
              {{ userInfo.nickname?.slice(0, 1) || userInfo.username?.slice(0, 1) }}
            </el-avatar>
            <div class="avatar-mask" :class="{ 'is-uploading': avatarUploading }" v-loading="avatarUploading">
              <el-icon v-if="!avatarUploading"><Camera /></el-icon>
              <span v-if="!avatarUploading">点击更换头像</span>
            </div>
          </el-upload>
          <h3 class="user-name">{{ userInfo.username }}</h3>
          <el-tag :type="isAdmin ? 'danger' : 'primary'" size="small">
            {{ isAdmin ? '管理员' : '普通用户' }}
          </el-tag>
        </div>
        <el-descriptions border :column="1">
          <el-descriptions-item label="用户名">{{ userInfo.username }}</el-descriptions-item>
          <el-descriptions-item label="昵称">{{ userInfo.nickname || '未填写' }}</el-descriptions-item>
          <el-descriptions-item label="邮箱">{{ userInfo.email || '未填写' }}</el-descriptions-item>
          <el-descriptions-item label="手机号">{{ userInfo.phone || '未填写' }}</el-descriptions-item>
          <el-descriptions-item label="性别">
            {{ userInfo.gender === 1 ? '男' : userInfo.gender === 2 ? '女' : '未选择' }}
          </el-descriptions-item>
        </el-descriptions>
      </div>
    </el-card>

    <!-- 历史访问对话记录（仅普通用户展示） -->
    <el-card shadow="hover" v-if="!isAdmin">
      <template #header>
        <div class="history-header">
          <span>历史访问对话记录</span>
          <el-button text type="primary" @click="loadSessions">
            <el-icon><Refresh /></el-icon>
            刷新
          </el-button>
        </div>
      </template>
      <div v-loading="sessionLoading">
        <el-empty v-if="!sessionLoading && sessionList.length === 0" description="暂无对话记录" />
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
          </div>
        </div>
        <div class="pagination-area" v-if="total > pageSize">
          <el-pagination background layout="prev, pager, next" :total="total"
            :page-size="pageSize" :current-page="pageNum" @current-change="handlePageChange" />
        </div>
      </div>
    </el-card>

    <!-- 对话详情弹窗 -->
    <el-dialog v-model="dialogVisible" :title="currentSession ? sessionTitleOf(currentSession) : '对话详情'" width="640px" top="6vh">
      <div v-loading="messageLoading" class="message-list">
        <el-empty v-if="!messageLoading && messages.length === 0" description="该会话暂无消息" />
        <div v-for="msg in messages" :key="msg.id" class="message-item"
          :class="msg.senderType === 1 ? 'user-message' : 'ai-message'">
          <div class="message-bubble">
            <MarkdownRenderer v-if="msg.senderType === 2" :content="msg.content" :is-ai-message="true" />
            <p v-else style="white-space: pre-wrap;">{{ msg.content }}</p>
          </div>
          <div class="message-time">{{ msg.createdAt }}</div>
        </div>
      </div>
    </el-dialog>

    <!-- 修改个人信息 -->
    <el-dialog v-model="profileDialogVisible" title="修改个人信息" width="480px" top="8vh"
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
        <el-button @click="profileDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="profileSubmitting" @click="submitProfile">保存</el-button>
      </template>
    </el-dialog>

    <!-- 修改密码 -->
    <el-dialog v-model="passwordDialogVisible" title="修改密码" width="420px" top="12vh"
      :close-on-click-modal="false">
      <el-form ref="passwordFormRef" :model="passwordForm" :rules="passwordRules" label-width="90px">
        <el-form-item label="新密码" prop="newPassword">
          <el-input v-model="passwordForm.newPassword" type="password" show-password placeholder="请输入新密码" />
        </el-form-item>
        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input v-model="passwordForm.confirmPassword" type="password" show-password
            placeholder="请再次输入新密码" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="passwordDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="passwordSubmitting" @click="submitPassword">确认修改</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Refresh, ChatRound, Clock, ChatDotRound, Timer, Edit, Lock, Camera } from '@element-plus/icons-vue'
import { getSessionList, getSessionDetail, updateProfile, updatePassword, uploadAvatar } from '@/api/frontend'
import { fileBaseUrl } from '@/config/index.js'
import MarkdownRenderer from '@/components/MarkdownRenderer.vue'

// 从登录时保存的用户信息中获取当前登录用户（路由守卫已保证存在）
const userInfo = reactive(JSON.parse(localStorage.getItem('userInfo') || '{}'))
// 是否为管理员
const isAdmin = userInfo.userType === 2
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
    total.value = res.total || sessionList.value.length
  }).finally(() => {
    sessionLoading.value = false
  })
}

const handlePageChange = (page) => {
  pageNum.value = page
  loadSessions()
}

// 查看对话详情
const dialogVisible = ref(false)
const messageLoading = ref(false)
const messages = ref([])
const currentSession = ref(null)

const viewSessionDetail = (session) => {
  currentSession.value = session
  dialogVisible.value = true
  messageLoading.value = true
  getSessionDetail(session.id).then(res => {
    messages.value = res || []
  }).finally(() => {
    messageLoading.value = false
  })
}

onMounted(() => {
  // 管理员无需加载历史对话记录
  if (!isAdmin) {
    loadSessions()
  }
})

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
</script>

<style scoped lang="scss">
// ================== 个人中心 · 紫蓝极光玻璃主题 ==================
.profile-page {
    position: relative;
    z-index: 0;
    box-sizing: border-box;
    padding: 28px 32px 40px !important;
    min-height: calc(100vh - 60px) !important;
    background: linear-gradient(135deg, #eef2ff 0%, #faf5ff 46%, #fdf2f8 100%) !important;
    overflow: hidden;

    // 装饰光斑
    &::before,
    &::after {
        content: '';
        position: absolute;
        z-index: -1;
        border-radius: 50%;
        filter: blur(90px);
        opacity: .5;
        pointer-events: none;
    }

    &::before {
        width: 460px;
        height: 460px;
        top: -160px;
        right: -100px;
        background: #a5b4fc;
    }

    &::after {
        width: 420px;
        height: 420px;
        bottom: -160px;
        left: -120px;
        background: #f0abfc;
    }

    // 卡片：玻璃拟态 + 渐变头
    :deep(.el-card) {
        border-radius: 22px;
        border: 1px solid rgba(255, 255, 255, .9);
        background: rgba(255, 255, 255, .78);
        backdrop-filter: blur(14px);
        box-shadow: 0 16px 40px rgba(99, 102, 241, .14);
        overflow: hidden;
    }

    :deep(.el-card__header) {
        background: linear-gradient(135deg, #6366f1 0%, #a855f7 100%);
        color: #fff;
        font-weight: 700;
        font-size: 16px;
        letter-spacing: 1px;
        padding: 16px 24px;
        border-bottom: none;

        .el-button {
            color: rgba(255, 255, 255, .92);

            &:hover {
                color: #fff;
                background: rgba(255, 255, 255, .18);
            }
        }
    }

    // 卡片头：标题 + 操作按钮
    .card-header {
        display: flex;
        align-items: center;
        justify-content: space-between;

        .header-actions {
            display: flex;
            gap: 8px;

            .el-button {
                background: rgba(255, 255, 255, .18);
                border: 1px solid rgba(255, 255, 255, .38);
                color: #fff;
                border-radius: 10px;
                font-weight: 600;
                transition: all .2s ease;

                &:hover {
                    background: rgba(255, 255, 255, .3);
                    border-color: rgba(255, 255, 255, .62);
                    color: #fff;
                }
            }
        }
    }

    // 头像区：居中，大头像带渐变光环
    .content {
        max-width: 640px;
        margin: 0 auto;
    }

    .avatar-area {
        text-align: center;
        margin-bottom: 28px;

        // 点击头像更换
        .avatar-upload {
            position: relative;
            display: inline-block;
            cursor: pointer;
            border-radius: 50%;
            vertical-align: middle;

            :deep(.el-upload) { display: block; }

            .avatar-mask {
                position: absolute; inset: 0;
                border-radius: 50%;
                display: flex; flex-direction: column;
                align-items: center; justify-content: center;
                gap: 4px;
                background: rgba(79, 70, 229, .45);
                color: #fff; font-size: 12px; font-weight: 600;
                opacity: 0;
                transition: opacity .25s ease;

                &.is-uploading { opacity: 1; }
            }

            &:hover .avatar-mask { opacity: 1; }
        }

        :deep(.el-avatar) {
            width: 120px !important;
            height: 120px !important;
            border: 4px solid #fff;
            box-shadow: 0 0 0 6px rgba(168, 85, 247, .28), 0 12px 32px rgba(168, 85, 247, .5);
        }

        .user-name {
            margin: 16px 0 10px;
            font-size: 26px;
            font-weight: 800;
            letter-spacing: 1px;
            background: linear-gradient(90deg, #4f46e5, #a855f7);
            -webkit-background-clip: text;
            background-clip: text;
            -webkit-text-fill-color: transparent;
            color: transparent;
        }

        :deep(.el-tag) {
            border: none;
            padding: 4px 14px;
            font-weight: 600;
        }
    }

    // 描述列表：紫蓝主题标签列
    :deep(.el-descriptions) {
        --el-descriptions-item-bordered-label-background: linear-gradient(135deg, #eef2ff, #faf5ff);
        border-radius: 16px;
        overflow: hidden;
        border: 1px solid rgba(168, 85, 247, .18);
    }

    :deep(.el-descriptions__label) {
        color: #4f46e5;
        font-weight: 700;
        width: 110px;
        background: linear-gradient(135deg, #eef2ff 0%, #faf5ff 100%) !important;
    }

    :deep(.el-descriptions__content) {
        color: #1f2937;
        font-weight: 500;
    }

    :deep(.el-descriptions__body) {
        background: transparent;
    }

    // 历史记录卡片头
    .history-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
    }

    // 会话列表
    .session-list {
        display: flex;
        flex-direction: column;
        gap: 12px;

        .session-item {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 16px;
            padding: 16px 18px;
            border-radius: 16px;
            border: 1px solid rgba(168, 85, 247, .16);
            background: linear-gradient(135deg, rgba(238, 242, 255, .6), rgba(253, 242, 248, .6));
            cursor: pointer;
            transition: all .3s ease;

            &:hover {
                transform: translateX(4px);
                border-color: rgba(168, 85, 247, .45);
                box-shadow: 0 8px 22px rgba(168, 85, 247, .18);
            }

            .session-main {
                flex: 1;
                min-width: 0;

                .session-title {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    font-size: 15px;
                    font-weight: 700;
                    color: #1e1b4b;
                    margin-bottom: 6px;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;

                    .el-icon {
                        color: #a855f7;
                    }
                }

                .session-preview {
                    font-size: 13px;
                    color: #6b7280;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }
            }

            .session-meta {
                display: flex;
                align-items: center;
                gap: 16px;
                flex-shrink: 0;

                .meta-item {
                    display: flex;
                    align-items: center;
                    gap: 4px;
                    font-size: 12px;
                    color: #7c3aed;
                    font-weight: 500;
                }
            }
        }
    }

    .pagination-area {
        display: flex;
        justify-content: center;
        margin-top: 18px;
    }

    // 弹窗：圆角 + 渐变头
    :deep(.el-overlay) {
        background-color: rgba(15, 23, 42, .45);
        backdrop-filter: blur(6px);
    }

    :deep(.el-dialog) {
        border-radius: 22px;
        overflow: hidden;
        box-shadow: 0 30px 70px rgba(2, 6, 23, .35);
    }

    :deep(.el-dialog__header) {
        margin-right: 0;
        padding: 18px 26px;
        background: linear-gradient(135deg, #eef2ff 0%, #fae8ff 100%);
    }

    :deep(.el-dialog__title) {
        color: #4f46e5;
        font-size: 17px;
        font-weight: 800;
        letter-spacing: 1px;
    }

    :deep(.el-dialog__headerbtn) {
        top: 10px;
        right: 12px;
        width: 34px;
        height: 34px;
        border-radius: 10px;
        transition: background .2s ease;

        &:hover {
            background: rgba(255, 255, 255, .45);
        }
    }

    :deep(.el-dialog__headerbtn .el-dialog__close) {
        color: #4f46e5;
    }

    // 对话消息
    .message-list {
        max-height: 60vh;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 14px;
        padding: 4px;

        &::-webkit-scrollbar {
            width: 6px;
        }

        &::-webkit-scrollbar-thumb {
            background: rgba(168, 85, 247, .3);
            border-radius: 6px;
        }

        .message-item {
            display: flex;
            flex-direction: column;
            max-width: 82%;

            &.user-message {
                align-self: flex-end;
                align-items: flex-end;

                .message-bubble {
                    background: linear-gradient(135deg, #eef2ff, #faf5ff);
                    border-color: #ddd6fe;
                }
            }

            &.ai-message {
                align-self: flex-start;
                align-items: flex-start;

                .message-bubble {
                    background: linear-gradient(135deg, #f0fdf4, #ecfdf5);
                    border-color: #bbf7d0;
                }
            }

            .message-bubble {
                padding: 10px 14px;
                border-radius: 14px;
                border: 1px solid transparent;
                font-size: 14px;
                line-height: 1.6;
                color: #1f2937;
                word-break: break-word;
                box-shadow: 0 2px 8px rgba(0, 0, 0, .04);
            }

            .message-time {
                font-size: 12px;
                color: #9ca3af;
                margin-top: 4px;
            }
        }
    }
}
</style>
