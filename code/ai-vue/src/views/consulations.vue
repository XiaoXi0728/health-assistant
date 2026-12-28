<template>
    <div>
        <PageHead title="心绪存档" />
        <el-table :data="tableData" style="width: 100%">
            <el-table-column label="会话ID" width="100">
                <template #default="scope">
                    <el-avatar class="user-avatar" :title="scope.row.userNickname || scope.row.username">
                        {{ (scope.row.userNickname || scope.row.username || '用').slice(0, 3) }}
                    </el-avatar>
                </template>
            </el-table-column>
            <el-table-column label="情绪日志">
                <template #default="scope">
                    <div class="session-title">{{ sessionTitleOf(scope.row) }}</div>
                    <div class="session-preview">{{ scope.row.lastMessageContent }}</div>
                </template>
            </el-table-column>
            <el-table-column prop="messageCount" label="消息数" width="100" />
            <el-table-column prop="lastMessageTime" label="时间" width="180" />
            <el-table-column label="操作" width="100">
                <template #default="scope">
                    <el-button text type="primary" @click="viewSessionDetail(scope.row)">详情</el-button>
                </template>
            </el-table-column>
        </el-table>
        <el-pagination layout="total,sizes,prev,pager,next" :page-sizes="[10, 20, 50]"
            :total="pagination.total" :page-size="pagination.pageSize" :current-page="pagination.currentPage"
            style="margin-top: 20px;" @size-change="handleSizeChange" @current-change="handleChange" />
        <el-dialog v-model="showDetailDialog" title="咨询会话详情" width="70%" :close-on-click-modal="false">
            <div class="session-detail">
                <div class="detail-header">
                    <div class="detail-row">
                        <div class="detail-label">用户：</div>
                        <div class="detail-value">{{ sessionDetail.userNickname }}</div>
                    </div>
                    <div class="detail-row">
                        <div class="detail-label">开始时间：</div>
                        <div class="detail-value">{{ sessionDetail.startedAt }}</div>
                    </div>
                    <div class="detail-row">
                        <div class="detail-label">消息数：</div>
                        <div class="detail-value">{{ sessionDetail.messageCount }}</div>
                    </div>
                </div>
                <div class="message-container">
                    <div class="message-header">
                        <h4>对话记录</h4>
                    </div>
                    <div class="message-list" v-loading="loadingMessages">
                        <div v-for="message in sessionMessages" :key="message.id" class="message-item"
                            :class="message.senderType === 1 ? 'user-message' : 'ai-message'">
                            <div class="message-meta">
                                <span class="sender">{{ message.senderType === 1 ? '用户' : 'AI助手' }}</span>
                                <span class="time">{{ message.createdAt }}</span>
                            </div>
                            <div class="message-content">{{ message.content }}</div>
                        </div>
                    </div>
                </div>
            </div>
            <template #footer> 
                <el-button @click="showDetailDialog = false">关闭</el-button>
            </template>
        </el-dialog>
    </div>
</template>

<script setup>
import PageHead from '@/components/pageHead.vue'
import { ref, onMounted, reactive } from 'vue'
import { getConsulationPage, getSessionDetail } from '@/api/admin'

const tableData = ref([])
const pagination = reactive({
    currentPage: 1,
    pageSize: 10,
    total: 0
})
// 会话详情加载状态
const loadingMessages = ref(false)
const sessionDetail = ref({})
const sessionMessages = ref([])
const viewSessionDetail = (row) => {
    loadingMessages.value = true
    showDetailDialog.value = true
    getSessionDetail(row.id).then(res => {
        loadingMessages.value = false
        sessionMessages.value = res
        sessionDetail.value = row
    })
}

const handleChange = (page) => {
    pagination.currentPage = page
    handleSearch()
}

// 切换每页条数：回到第一页重新查询
const handleSizeChange = (size) => {
    pagination.pageSize = size
    pagination.currentPage = 1
    handleSearch()
}

const handleSearch = () => {
    getConsulationPage(pagination).then(res => {
        const { records, total } = res
        tableData.value = records
        pagination.total = total
    })
}

const showDetailDialog = ref(false)

// 会话标题：固定文案 + 会话日期（年月日）
const sessionTitleOf = (row) => {
    const source = row.startedAt || row.lastMessageTime || row.sessionTitle || ''
    const m = String(source).match(/(\d{4})[-/](\d{1,2})[-/](\d{1,2})/)
    if (!m) return '小度AI顾问'
    return `小度AI顾问 · ${m[1]}年${Number(m[2])}月${Number(m[3])}日`
}

onMounted(() => {
    handleSearch()
})

</script>

<style scoped lang="scss">
// 会话ID列头像：最多显示3个字符，超出隐藏
.user-avatar {
    font-size: 12px;
    letter-spacing: 0;
    white-space: nowrap;
    overflow: hidden;
}

// ================== 咨询记录 · 玫瑰粉极光玻璃主题 ==================
// 根容器（模板为无类名 div，通过内部 PageHead 定位，不改动模板）
div:has(> .page-head) {
    position: relative;
    z-index: 0;
    box-sizing: border-box;
    padding: 24px 28px 36px !important;
    min-height: calc(100vh - 60px) !important;
    background: linear-gradient(135deg, #fdf2f8 0%, #faf5ff 46%, #eff6ff 100%) !important;
    overflow: hidden;

    // 装饰光斑
    &::before,
    &::after {
        content: '';
        position: absolute;
        z-index: -1;
        border-radius: 50%;
        filter: blur(90px);
        opacity: .45;
        pointer-events: none;
    }

    &::before {
        width: 440px;
        height: 440px;
        top: -150px;
        right: -110px;
        background: #f9a8d4;
    }

    &::after {
        width: 400px;
        height: 400px;
        bottom: -150px;
        left: -120px;
        background: #c4b5fd;
    }

    // 页头：渐变标题 + 主题色竖条
    .page-head.page-head {
        position: relative;
        margin: 2px 0 20px !important;
        padding-left: 18px;
    }

    .page-head.page-head::before {
        content: '';
        position: absolute;
        left: 0;
        top: 50%;
        transform: translateY(-50%);
        width: 7px;
        height: 26px;
        border-radius: 4px;
        background: linear-gradient(180deg, #ec4899, #a855f7);
        box-shadow: 0 4px 12px rgba(236, 72, 153, .45);
    }

    :deep(.page-head .page-title) {
        font-size: 26px;
        font-weight: 800;
        letter-spacing: 1px;
        background: linear-gradient(90deg, #be185d, #a21caf);
        -webkit-background-clip: text;
        background-clip: text;
        -webkit-text-fill-color: transparent;
        color: transparent;
    }

    // 表格：玻璃面板 + 渐变表头
    :deep(.el-table) {
        --el-table-border-color: rgba(148, 163, 184, .25);
        --el-table-bg-color: transparent;
        --el-table-tr-bg-color: rgba(255, 255, 255, .92);
        --el-table-header-text-color: #9d174d;
        --el-table-text-color: #334155;
        --el-table-row-hover-bg-color: rgba(236, 72, 153, .08);

        border-radius: 18px;
        border: 1px solid rgba(255, 255, 255, .85);
        background: rgba(255, 255, 255, .55);
        backdrop-filter: blur(10px);
        box-shadow: 0 10px 30px rgba(236, 72, 153, .12);
    }

    :deep(.el-table th.el-table__cell) {
        background: linear-gradient(135deg, #fce7f3 0%, #f3e8ff 100%);
        font-weight: 700;
        font-size: 13px;
        letter-spacing: 1px;
    }

    :deep(.el-table__inner-wrapper::before) {
        display: none;
    }

    :deep(.el-table .el-avatar) {
        background: linear-gradient(135deg, #ec4899, #a855f7);
        color: #fff;
        font-weight: 700;
        box-shadow: 0 4px 10px rgba(236, 72, 153, .35);
    }

    // 表格内文字
    .session-title {
        font-weight: 700;
        color: #1f2937;
        margin-bottom: 4px;
    }

    .session-preview {
        font-size: 13px;
        color: #6b7280;
        margin-bottom: 4px;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
    }

    // 按钮：文字按钮改为药丸样式
    :deep(.el-button--primary:not(.is-text):not(.is-link)) {
        border: none;
        border-radius: 12px;
        background: linear-gradient(135deg, #ec4899 0%, #a855f7 100%);
        box-shadow: 0 8px 18px rgba(236, 72, 153, .35);
        font-weight: 600;
        transition: all .25s ease;

        &:hover {
            transform: translateY(-2px);
            box-shadow: 0 12px 24px rgba(236, 72, 153, .45);
            filter: brightness(1.06);
        }

        &:active {
            transform: translateY(0);
        }
    }

    :deep(.el-button--default:not(.is-text)) {
        border-radius: 12px;
        background: rgba(255, 255, 255, .85);
        border-color: rgba(219, 39, 119, .35);
        color: #9d174d;
        transition: all .25s ease;

        &:hover {
            background: #fdf2f8;
            border-color: #ec4899;
            color: #be185d;
            transform: translateY(-1px);
        }
    }

    :deep(.el-button.is-text) {
        border-radius: 999px;
        padding: 6px 12px;
        font-weight: 600;

        &:hover {
            background: rgba(236, 72, 153, .1);
        }
    }

    // 分页：玻璃圆片
    :deep(.el-pagination) {
        --el-pagination-text-color: #64748b;
        --el-pagination-button-color: #475569;
        --el-pagination-hover-color: #db2777;
        justify-content: flex-end;
    }

    :deep(.el-pager li) {
        margin: 0 3px;
        border-radius: 10px;
        font-weight: 600;
        background: rgba(255, 255, 255, .85);
        border: 1px solid rgba(148, 163, 184, .25);

        &.is-active {
            background: linear-gradient(135deg, #ec4899, #a855f7);
            border-color: transparent;
            color: #fff;
            box-shadow: 0 4px 12px rgba(236, 72, 153, .4);
        }
    }

    :deep(.el-pagination .btn-prev),
    :deep(.el-pagination .btn-next) {
        border-radius: 10px;
        background: rgba(255, 255, 255, .85);
    }

    // 详情弹窗：圆角 + 渐变头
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
        background: linear-gradient(135deg, #fce7f3 0%, #fae8ff 100%);
    }

    :deep(.el-dialog__title) {
        color: #9d174d;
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
        color: #9d174d;
    }

    :deep(.el-dialog__body) {
        padding: 22px 26px;
        background: #fffafc;
    }

    :deep(.el-dialog__footer) {
        padding: 12px 26px 20px;
    }

    // 会话详情内容
    .session-detail {
        max-height: 70vh;
        overflow-y: auto;

        &::-webkit-scrollbar {
            width: 6px;
        }

        &::-webkit-scrollbar-thumb {
            background: rgba(236, 72, 153, .3);
            border-radius: 6px;
        }

        .detail-header {
            margin-bottom: 20px;
            padding: 16px 20px;
            background: linear-gradient(135deg, rgba(252, 231, 243, .8), rgba(243, 232, 255, .8));
            border-radius: 16px;
            border: 1px solid rgba(236, 72, 153, .18);
        }

        .detail-row {
            display: flex;
            align-items: center;
            margin-bottom: 8px;

            &:last-child {
                margin-bottom: 0;
            }

            .detail-label {
                font-weight: 600;
                color: #9d174d;
                min-width: 80px;
                margin-right: 8px;
            }

            .detail-value {
                color: #1f2937;
            }
        }
    }

    // 对话记录
    .message-container {
        margin-top: 20px;

        .message-header {
            margin-bottom: 16px;

            h4 {
                margin: 0;
                color: #9d174d;
                font-size: 16px;
                font-weight: 800;
                letter-spacing: 1px;
            }
        }

        .message-list {
            max-height: 400px;
            overflow-y: auto;
            border: 1px solid rgba(236, 72, 153, .18);
            border-radius: 16px;
            padding: 16px;
            background: rgba(255, 255, 255, .8);

            &::-webkit-scrollbar {
                width: 6px;
            }

            &::-webkit-scrollbar-thumb {
                background: rgba(236, 72, 153, .3);
                border-radius: 6px;
            }

            .message-item {
                margin-bottom: 12px;
                padding: 12px 14px;
                border-radius: 14px;
                background: #f8fafc;
                border: 1px solid #e2e8f0;
                transition: transform .2s ease;

                &:hover {
                    transform: translateX(2px);
                }

                &:last-child {
                    margin-bottom: 0;
                }

                &.user-message {
                    background: linear-gradient(135deg, #fdf2f8, #fce7f3);
                    border-color: #fbcfe8;
                }

                &.ai-message {
                    background: linear-gradient(135deg, #f0fdf4, #ecfdf5);
                    border-color: #a7f3d0;
                }

                .message-meta {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 8px;

                    .sender {
                        font-weight: 700;
                        color: #1f2937;
                    }

                    .time {
                        font-size: 12px;
                        color: #9ca3af;
                    }
                }

                .message-content {
                    color: #374151;
                    line-height: 1.7;
                    white-space: pre-wrap;
                    margin-top: 4px;
                    font-size: 14px;
                }
            }
        }
    }
}
</style>
