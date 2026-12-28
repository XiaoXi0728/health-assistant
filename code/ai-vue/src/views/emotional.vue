<template>
    <div>
        <PageHead title="心绪洞察" />
        <TableSearch :formItem="formItem" @search="handleSearch" />
        <el-table :data="tableData" style="width: 100%">
            <el-table-column prop="userId" label="用户ID" width="80" />
            <el-table-column label="会话ID" width="80">
                <template #default="scope">
                    <el-avatar class="user-avatar" :title="scope.row.nickname || scope.row.username">
                        {{ (scope.row.nickname || scope.row.username || '用').slice(0, 3) }}
                    </el-avatar>
                </template>
            </el-table-column>
            <el-table-column prop="diaryDate" label="记录日期" width="120" />
            <el-table-column label="情绪评分" width="280">
                <template #default="scope">
                    <el-rate :model-value="scope.row.moodScore" :max="10" disabled />
                </template>
            </el-table-column>
            <el-table-column label="生活指标" width="100">
                <template #default="scope">
                    <div>
                        <p>睡眠:{{ scope.row.sleepQuality }} / 5</p>
                        <p>压力:{{ scope.row.stressLevel }} / 5</p>
                    </div>
                </template>
            </el-table-column>
            <el-table-column prop="emotionTriggers" label="情绪触发因素" width="120" />
            <el-table-column prop="diaryContent" label="日记内容" width="240" />
            <el-table-column label="操作" width="180" fixed="right">
                <template #default="scope">
                    <el-button text type="primary" @click="viewSessionDetail(scope.row)">详情</el-button>
                    <el-button text type="danger" @click="handleDelete(scope.row)">删除</el-button>
                </template>
            </el-table-column>
        </el-table>
        <el-pagination layout="total,sizes,prev,pager,next" :page-sizes="[10, 20, 50]"
            :total="pagination.total" :page-size="pagination.size" :current-page="pagination.current"
            style="margin-top: 20px;" @size-change="handleSizeChange" @current-change="handleChange" />
        <el-dialog v-model="detailDialogVisible" title="情绪日志详情" width="700px" :close-on-click-modal="false">
            <div v-if="currentDetail" class="detail-content">
                <div class="detail-section">
                    <h4>用户信息</h4>
                    <el-descriptions :column="2" border>
                        <el-descriptions-item label="用户名">{{ currentDetail.username }}</el-descriptions-item>
                        <el-descriptions-item label="昵称">{{ currentDetail.nickname }}</el-descriptions-item>
                        <el-descriptions-item label="用户ID">{{ currentDetail.userId }}</el-descriptions-item>
                        <el-descriptions-item label="记录日期">{{ currentDetail.diaryDate }}</el-descriptions-item>
                    </el-descriptions>
                </div>
                <div class="detail-section">
                    <h4>情绪状态</h4>
                    <el-descriptions :column="2" border>
                        <el-descriptions-item label="情绪评分">
                            <el-rate :model-value="currentDetail.moodScore" :max="10" disabled />
                        </el-descriptions-item>
                        <el-descriptions-item label="主要情绪">
                            <el-tag :type="getEmotionTagType(currentDetail.dominantEmotion)">{{
                                currentDetail.dominantEmotion ||
                                '-' }}</el-tag>
                        </el-descriptions-item>
                        <el-descriptions-item label="睡眠质量">{{ currentDetail.sleepQuality || '-' }} /
                            5</el-descriptions-item>
                        <el-descriptions-item label="压力水平">{{ currentDetail.stressLevel || '-' }} /
                            5</el-descriptions-item>
                    </el-descriptions>
                </div>
                <div class="detail-section">
                    <h4>日记内容</h4>
                    <el-descriptions :column="1" border>
                        <el-descriptions-item label="情绪触发因素">{{ currentDetail.emotionTriggers || '无'
                            }}</el-descriptions-item>
                        <el-descriptions-item label="日记内容">{{ currentDetail.diaryContent || '无'
                            }}</el-descriptions-item>
                    </el-descriptions>
                </div>
                <div class="detail-section">
                    <h4>AI情绪分析结果</h4>
                    <div class="ai-analysis-result">
                        <el-descriptions :column="2" border>
                            <el-descriptions-item label="主要情绪">
                                <el-tag :type="getAiEmotionTagType(aiData.primaryEmotion)">{{ aiData.primaryEmotion
                                    }}</el-tag>
                            </el-descriptions-item>
                            <el-descriptions-item label="情绪强度">
                                <el-progress :percentage="aiData.emotionScore"
                                    :color="getEmotionScoreColor(aiData.emotionScore)" :stroke-width="8" />
                            </el-descriptions-item>
                            <el-descriptions-item label="风险等级">
                                <el-tag :type="getRiskLevelTagType(aiData.riskLevel)">{{
                                    getRiskLevelText(aiData.riskLevel)
                                    }}</el-tag>
                            </el-descriptions-item>
                            <el-descriptions-item label="情绪性质">
                                <el-tag :type="aiData.isNegative ? 'danger' : 'success'">{{ aiData.isNegative ? '负面情绪' :
                                    '正面情绪' }}</el-tag>
                            </el-descriptions-item>
                        </el-descriptions>
                        <div class="ai-suggestion-section">
                            <h5>专业建议</h5>
                            <div class="suggestion-content">{{ aiData.suggestion || '无' }}</div>
                        </div>
                        <div class="ai-risk-section">
                            <h5>风险描述</h5>
                            <div class="risk-content">{{ aiData.riskDescription || '无' }}</div>
                        </div>
                        <div class="ai-improvements-section">
                            <h5>改善建议</h5>
                            <ul class="improvement-list">
                                <li v-for="item in aiData.improvementSuggestions" :key="item">{{ item }}</li>
                            </ul>
                        </div>
                    </div>
                </div>
                <div class="detail-section">
                    <h4>时间信息</h4>
                    <el-descriptions :column="2" border>
                        <el-descriptions-item label="创建时间">{{ currentDetail.createdAt }}</el-descriptions-item>
                        <el-descriptions-item label="更新时间">{{ currentDetail.updatedAt }}</el-descriptions-item>
                    </el-descriptions>
                </div>
            </div>
            <template #footer>
                <el-button @click="detailDialogVisible = false">关闭</el-button>
            </template>
        </el-dialog>
    </div>
</template>

<script setup>
import { onMounted, ref, reactive } from 'vue'
import PageHead from '@/components/pageHead.vue'
import TableSearch from '@/components/TableSearch.vue'
import { getEmotionalPage, deleteEmotional } from '@/api/admin.js'
import { ElMessage, ElMessageBox } from 'element-plus'


// tag标签数据
const getEmotionTagType = (emotion) => {
    const emotionTypes = {
        '快乐': 'success',
        '平静': 'info',
        '兴奋': 'warning',
        '愤怒': 'danger',
        '悲伤': 'info',
        '焦虑': 'warning'
    }
    return emotionTypes[emotion] || 'info'
}

const getAiEmotionTagType = (emotion) => {
    const emotionTagMap = {
        '快乐': 'success',
        '平静': 'success',
        '兴奋': 'warning',
        '满足': 'success',
        '愤怒': 'danger',
        '悲伤': 'info',
        '焦虑': 'warning',
        '恐惧': 'danger',
        '沮丧': 'info',
        '压力': 'warning'
    }
    return emotionTagMap[emotion] || 'info'
}

const getEmotionScoreColor = (score) => {
    if (score >= 80) return '#f56c6c'
    if (score >= 60) return '#e6a23c'
    if (score >= 40) return '#909399'
    return '#67c23a'
}

const getRiskLevelTagType = (riskLevel) => {
    const riskTagMap = {
        0: 'success',
        1: 'info',
        2: 'warning',
        3: 'danger'
    }
    return riskTagMap[riskLevel] || 'info'
}

const getRiskLevelText = (riskLevel) => {
    const riskTextMap = {
        0: '正常',
        1: '关注',
        2: '预警',
        3: '危机'
    }
    return riskTextMap[riskLevel] || '未知风险等级'
}
// 情绪评分范围
const formItem = [
    { comp: 'input', label: '用户ID', prop: 'userId', placeholder: '请输入用户ID' },
    {
        comp: 'select', label: '情绪评分', prop: 'moodScoreRange', placeholder: '请选择评分范围',
        options: [
            {
                label: '低分(1-3)',
                value: '1-3'
            },
            {
                label: '中分(4-6)',
                value: '4-6'
            },
            {
                label: '高分(7-10)',
                value: '7-10'
            }
        ]
    }
]

// 列表
const tableData = ref([])
// 分页参数
const pagination = reactive({
    current: 1,
    size: 10,
    total: 0,
})
const handleChange = (page) => {
    pagination.current = page
    handleSearch()
}
// 切换每页条数：回到第一页重新查询
const handleSizeChange = (size) => {
    pagination.size = size
    pagination.current = 1
    handleSearch()
}
const handleSearch = async (formData) => {
    const params = {
        ...pagination,
        ...formData,
    }
    if (params.moodScoreRange) {
        const [min, max] = params.moodScoreRange.split('-').map(Number)
        params.minMoodScore = min
        params.maxMoodScore = max
        delete params.moodScoreRange
    }
    const { records, total } = await getEmotionalPage(params)
    tableData.value = records
    pagination.total = total
}
// 详情弹窗
const detailDialogVisible = ref(false)
const currentDetail = ref(null)
const aiData = ref(null)
const viewSessionDetail = (row) => {
    currentDetail.value = row
    if (row.aiEmotionAnalysis) {
        aiData.value = JSON.parse(row.aiEmotionAnalysis)
        console.log(aiData.value)
    } else {
        aiData.value = {}
        console.log('无AI情绪分析结果')
    }
    detailDialogVisible.value = true
}

// 删除
const handleDelete = (row) => {
    ElMessageBox.confirm(`确认要删除情绪记录${row.id}吗？`,
        '确认', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'danger'
    }).then(() => {
        deleteEmotional(row.id).then(() => {
            ElMessage.success('删除成功')
            handleSearch()
        })
    })
}

onMounted(() => {
    handleSearch()
})

</script>

<style scoped lang="scss">
// ================== 情感分析 · 琥珀橙极光玻璃主题 ==================
// 根容器（模板为无类名 div，通过内部 PageHead 定位，不改动模板）
div:has(> .page-head) {
    position: relative;
    z-index: 0;
    box-sizing: border-box;
    padding: 24px 28px 36px !important;
    min-height: calc(100vh - 60px) !important;
    background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 44%, #fff1e6 100%) !important;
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
        background: #fcd34d;
    }

    &::after {
        width: 400px;
        height: 400px;
        bottom: -150px;
        left: -120px;
        background: #fda4af;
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
        background: linear-gradient(180deg, #f59e0b, #f97316);
        box-shadow: 0 4px 12px rgba(245, 158, 11, .45);
    }

    :deep(.page-head .page-title) {
        font-size: 26px;
        font-weight: 800;
        letter-spacing: 1px;
        background: linear-gradient(90deg, #b45309, #c2410c);
        -webkit-background-clip: text;
        background-clip: text;
        -webkit-text-fill-color: transparent;
        color: transparent;
    }

    // 搜索面板：玻璃卡片
    :deep(.el-form) {
        background: rgba(255, 255, 255, .72);
        backdrop-filter: blur(12px);
        border: 1px solid rgba(255, 255, 255, .9);
        border-radius: 18px;
        padding: 18px 22px 14px;
        box-shadow: 0 8px 26px rgba(245, 158, 11, .12);
    }

    :deep(.el-form-item__label) {
        color: #431407;
        font-weight: 600;
    }

    :deep(.el-input__wrapper),
    :deep(.el-select__wrapper) {
        border-radius: 10px;
    }

    // 表格：玻璃面板 + 渐变表头（不设 border-radius，避免 fixed 列被圆角裁剪）
    :deep(.el-table) {
        --el-table-border-color: rgba(148, 163, 184, .25);
        --el-table-bg-color: transparent;
        --el-table-tr-bg-color: rgba(255, 255, 255, .92);
        --el-table-header-text-color: #92400e;
        --el-table-text-color: #334155;
        --el-table-row-hover-bg-color: rgba(245, 158, 11, .1);

        border: 1px solid rgba(255, 255, 255, .85);
        background: rgba(255, 255, 255, .55);
        backdrop-filter: blur(10px);
        box-shadow: 0 10px 30px rgba(245, 158, 11, .14);
    }

    :deep(.el-table th.el-table__cell) {
        background: linear-gradient(135deg, #fef3c7 0%, #ffe4e6 100%);
        font-weight: 700;
        font-size: 13px;
        letter-spacing: 1px;
    }

    :deep(.el-table__inner-wrapper::before) {
        display: none;
    }

    :deep(.el-table .el-avatar) {
        background: linear-gradient(135deg, #f59e0b, #f97316);
        color: #fff;
        font-weight: 700;
        box-shadow: 0 4px 10px rgba(245, 158, 11, .35);
    }

    // 会话ID列头像：最多显示3个字符，超出隐藏
    :deep(.el-table .user-avatar) {
        font-size: 12px;
        letter-spacing: 0;
        white-space: nowrap;
        overflow: hidden;
    }

    // 按钮：主题色渐变主按钮
    :deep(.el-button--primary:not(.is-text):not(.is-link)) {
        border: none;
        border-radius: 12px;
        background: linear-gradient(135deg, #f59e0b 0%, #f97316 100%);
        box-shadow: 0 8px 18px rgba(245, 158, 11, .35);
        font-weight: 600;
        transition: all .25s ease;

        &:hover {
            transform: translateY(-2px);
            box-shadow: 0 12px 24px rgba(245, 158, 11, .45);
            filter: brightness(1.06);
        }

        &:active {
            transform: translateY(0);
        }
    }

    :deep(.el-button--default:not(.is-text)) {
        border-radius: 12px;
        background: rgba(255, 255, 255, .85);
        border-color: rgba(217, 119, 6, .35);
        color: #92400e;
        transition: all .25s ease;

        &:hover {
            background: #fffbeb;
            border-color: #f59e0b;
            color: #b45309;
            transform: translateY(-1px);
        }
    }

    :deep(.el-button.is-text) {
        border-radius: 999px;
        padding: 6px 12px;
        font-weight: 600;

        &:hover {
            background: rgba(245, 158, 11, .12);
        }
    }

    // 分页：玻璃圆片
    :deep(.el-pagination) {
        --el-pagination-text-color: #64748b;
        --el-pagination-button-color: #475569;
        --el-pagination-hover-color: #d97706;
        justify-content: flex-end;
    }

    :deep(.el-pager li) {
        margin: 0 3px;
        border-radius: 10px;
        font-weight: 600;
        background: rgba(255, 255, 255, .85);
        border: 1px solid rgba(148, 163, 184, .25);

        &.is-active {
            background: linear-gradient(135deg, #f59e0b, #f97316);
            border-color: transparent;
            color: #fff;
            box-shadow: 0 4px 12px rgba(245, 158, 11, .4);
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
        background: linear-gradient(135deg, #fef3c7 0%, #ffe4e6 100%);
    }

    :deep(.el-dialog__title) {
        color: #92400e;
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
        color: #92400e;
    }

    :deep(.el-dialog__body) {
        padding: 22px 26px;
        background: #fffcf7;
    }

    :deep(.el-dialog__footer) {
        padding: 12px 26px 20px;
    }

    // 描述列表：琥珀色标签底
    :deep(.el-descriptions) {
        --el-descriptions-item-bordered-label-background: #fff7e6;
    }

    :deep(.el-descriptions__label) {
        color: #92400e;
        font-weight: 600;
    }

    // 详情分区
    .detail-content {
        .detail-section {
            margin-bottom: 24px;

            h4 {
                position: relative;
                margin: 0 0 16px 0;
                padding-left: 14px;
                color: #78350f;
                font-size: 16px;
                font-weight: 800;
                letter-spacing: 1px;

                &::before {
                    content: '';
                    position: absolute;
                    left: 0;
                    top: 50%;
                    transform: translateY(-50%);
                    width: 5px;
                    height: 16px;
                    border-radius: 3px;
                    background: linear-gradient(180deg, #f59e0b, #f97316);
                }
            }
        }
    }

    // AI 分析结果
    .ai-analysis-result {

        .ai-suggestion-section,
        .ai-risk-section,
        .ai-improvements-section {
            margin-top: 16px;
            padding: 14px 16px;
            background: linear-gradient(135deg, rgba(254, 243, 199, .55), rgba(255, 228, 230, .55));
            border-radius: 14px;
            border: 1px solid rgba(245, 158, 11, .2);

            h5 {
                margin: 0 0 8px 0;
                color: #92400e;
                font-size: 14px;
                font-weight: 700;
            }
        }

        .suggestion-content,
        .risk-content {
            line-height: 1.7;
            color: #57534e;
            background: rgba(255, 255, 255, .92);
            padding: 10px 12px;
            border-radius: 10px;
            border: 1px solid rgba(245, 158, 11, .18);
        }

        .improvement-list {
            margin: 0;
            padding-left: 20px;

            li {
                margin-bottom: 4px;
                color: #57534e;
                line-height: 1.6;

                &::marker {
                    color: #f59e0b;
                }
            }
        }

        .el-progress {
            .el-progress__text {
                font-size: 12px !important;
            }
        }
    }
}
</style>