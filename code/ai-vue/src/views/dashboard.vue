<template>
    <div class="dashboard-container">
        <!-- 四个卡片 -->
        <el-row :gutter="24">
            <el-col :span="6">
                <el-card v-if="aiData.systemOverview">
                    <div class="card-content">
                        <div class="avatar users" :style="{ '--icon-url': `url(${iconUrl1})` }" />
                        <div class="info">
                            <p class="title">总用户数</p>
                            <p class="number">{{ aiData.systemOverview.totalUsers }}</p>
                            <p class="subtitle-title">活跃用户：{{ aiData.systemOverview.activeUsers || 0 }}</p>
                        </div>
                    </div>
                </el-card>
            </el-col>
            <el-col :span="6">
                <el-card v-if="aiData.systemOverview">
                    <div class="card-content">
                        <div class="avatar like" :style="{ '--icon-url': `url(${iconUrl2})` }" />
                        <div class="info">
                            <p class="title">情绪日志</p>
                            <p class="number">{{ aiData.systemOverview.totalDiaries }}</p>
                            <p class="subtitle-title">今日新增：{{ aiData.systemOverview.todayNewDiaries || 0 }}</p>
                        </div>
                    </div>
                </el-card>
            </el-col>
            <el-col :span="6">
                <el-card v-if="aiData.systemOverview">
                    <div class="card-content">
                        <div class="avatar comments" :style="{ '--icon-url': `url(${iconUrl3})` }" />
                        <div class="info">
                            <p class="title">咨询会话</p>
                            <p class="number">{{ aiData.systemOverview.totalSessions }}</p>
                            <p class="subtitle-title">今日新增：{{ aiData.systemOverview.todayNewSessions || 0 }}</p>
                        </div>
                    </div>
                </el-card>
            </el-col>
            <el-col :span="6">
                <el-card v-if="aiData.systemOverview">
                    <div class="card-content">
                        <div class="avatar smile" :style="{ '--icon-url': `url(${iconUrl4})` }" />
                        <div class="info">
                            <p class="title">平均情绪</p>
                            <p class="number">{{ aiData.systemOverview.avgMoodScore }}/10</p>
                            <p class="subtitle-title">情绪健康指数</p>
                        </div>
                    </div>
                </el-card>
            </el-col>
        </el-row>
        <!-- 图表 -->
        <el-row :gutter="24" style="margin-top: 20px;">
            <el-col :span="12">
                <el-card width="100%">
                    <template #header>
                        <div class="card-header">
                            情绪趋势分析
                        </div>
                    </template>
                    <div class="chart-content">
                        <div ref="emotionChartRef" style="width: 100%;height: 280px;"></div>
                    </div>
                </el-card>
            </el-col>
            <el-col :span="12">
                <el-card width="100%">
                    <template #header>
                        <div class="card-header">
                            咨询会话统计
                        </div>
                    </template>
                    <div class="chart-content">
                        <div v-if="aiData.consultationStats" class="consultation-stats">
                            <div class="stat-item">
                                <div class="stat-label">总会话数</div>
                                <div class="stat-value">{{ aiData.consultationStats.totalSessions }}</div>
                            </div>
                            <div class="stat-item">
                                <div class="stat-label">平均时长</div>
                                <div class="stat-value">{{ aiData.consultationStats.avgDurationMinutes }}分钟</div>
                            </div>
                            <div class="stat-item">
                                <div class="stat-label">活跃用户</div>
                                <div class="stat-value">{{ aiData.systemOverview.activeUsers }}</div>
                            </div>
                        </div>
                        <div ref="consultationChartRef" style="width: 100%;height: 200px;"></div>
                    </div>
                </el-card>
            </el-col>
        </el-row>
        <el-row style="margin-top: 20px;">
            <el-col :span="24">
                <el-card>
                    <template #header>
                        <div class="card-header">
                            用户活跃度趋势
                        </div>
                    </template>
                    <div class="chart-content">
                        <div ref="userActivityChartRef" style="width: 100%;height: 220px;"></div>
                    </div>
                </el-card>
            </el-col>
        </el-row>
    </div>
</template>

<script setup>
import { getAnalyticsOverview } from '@/api/admin'
import { onMounted, ref } from 'vue'
import * as echarts from 'echarts'

// 统计图片引入
const iconUrl1 = new URL('@/assets/images/users.png', import.meta.url).href
const iconUrl2 = new URL('@/assets/images/like.png', import.meta.url).href
const iconUrl3 = new URL('@/assets/images/comments.png', import.meta.url).href
const iconUrl4 = new URL('@/assets/images/smile.png', import.meta.url).href

const aiData = ref({})
// 情绪趋势
let emotionChart = ref(null)
const emotionChartRef = ref(null)
// 用户活跃度趋势
let userActivityChart = ref(null)
const userActivityChartRef = ref(null)
// 咨询趋势
let consultationChart = ref(null)
const consultationChartRef = ref(null)
// 初始化图表
const initCharts = (() => {
    initEmotionChart()
    initConsultationChart()
    initUserActivityChart()
})

const initEmotionChart = (() => {
    // 销毁现有图表
    if (emotionChart.value) {
        emotionChart.value.dispose()
    }
    // 创建echarts实例
    emotionChart.value = echarts.init(emotionChartRef.value)
    // 获取情绪趋势数据
    const TrendData = aiData.value.emotionTrend || []
    // 配置项
    const option = {
        title: {
            text: '情绪趋势分析',
            textStyle: {
                color: '#2d3436',
                fontSize: 16,
                fontWeight: 'bold'
            },
            left: 'center',
            top: 10
        },
        tooltip: {
            trigger: 'axis',
            borderColor: '#fab1a0',
            borderWidth: 1,
            textStyle: {
                color: '#2d3436',
            }
        },
        legend: {
            data: ['平均情绪评分', '记录数量'],
            top: 40,
        },
        grid: {
            left: '3%',
            right: '4%',
            top: 80,
            bottom: '3%',
        },
        xAxis: {
            type: 'category',
            data: TrendData.map(item => item.date),
            axisLine: {
                lineStyle: {
                    color: '#2d3436'
                }
            }
        },
        yAxis: [
            {
                type: 'value',
                name: '情绪评分',
                position: 'left',
                axisLine: {
                    lineStyle: {
                        color: '#2d3436'
                    }
                }
            },
            {
                type: 'value',
                name: '记录数量',
                position: 'right',
                axisLine: {
                    lineStyle: {
                        color: '#2d3436'
                    }
                }
            },
        ],
        series: [
            {
                name: '平均情绪评分',
                type: 'line',
                data: TrendData.map(item => item.avgMoodScore),
                smooth: true,
                lineStyle: {
                    width: 3,
                    color: '#faebaf',
                },
                itemStyle: {
                    color: '#faebaf',
                }
            },
            {
                name: '记录数量',
                type: 'line',
                data: TrendData.map(item => item.recordCount),
                smooth: true,
                lineStyle: {
                    width: 3,
                    color: '#eeb5a3',
                },
                itemStyle: {
                    color: '#eeb5a3',
                }
            },
        ]
    }
    // 设置图表配置项
    emotionChart.value.setOption(option)
})
// 咨询会话统计
const initConsultationChart = () => {
    if (!consultationChartRef.value) return
    if (consultationChart.value) {
        consultationChart.value.dispose()
    }
    consultationChart.value = echarts.init(consultationChartRef.value)
    // 获取数据
    const dailyTrend = aiData.value.consultationStats.dailyTrend || []
    // 配置项
    const option = {
        title: {
            text: '咨询活动统计',
            textStyle: {
                fontSize: 16,
                fontWeight: 600,
                color: '#2d3436'
            },
            left: 'center',
            top: 10
        },
        tooltip: {
            trigger: 'axis',
            backgroundColor: 'rgba(255, 255, 255, 0.95)',
            borderColor: '#fab1a0',
            borderWidth: 1,
            textStyle: {
                color: '#2d3436'
            }
        },
        legend: {
            data: ['会话数量', '参与用户数'],
            top: 40,
            textStyle: {
                color: '#636e72'
            }
        },
        grid: {
            left: '3%',
            right: '4%',
            bottom: '3%',
            top: 80,
            containLabel: true
        },
        xAxis: {
            type: 'category',
            data: dailyTrend.map(item => item.date),
            axisLine: {
                lineStyle: {
                    color: 'rgba(244, 162, 97, 0.3)'
                }
            },
            axisLabel: {
                color: '#636e72'
            }
        },
        yAxis: {
            type: 'value',
            axisLabel: {
                color: '#636e72'
            },
            axisLine: {
                lineStyle: {
                    color: 'rgba(244, 162, 97, 0.3)'
                }
            },
            splitLine: {
                lineStyle: {
                    color: 'rgba(244, 162, 97, 0.1)'
                }
            }
        },
        series: [
            {
                name: '会话数量',
                type: 'bar',
                data: dailyTrend.map(item => item.sessionCount),
                itemStyle: {
                    color: {
                        type: 'linear',
                        x: 0,
                        y: 0,
                        x2: 0,
                        y2: 1,
                        colorStops: [
                            { offset: 0, color: '#74b9ff' },
                            { offset: 1, color: '#0984e3' }
                        ]
                    }
                },
                barWidth: '40%'
            },
            {
                name: '参与用户数',
                type: 'bar',
                data: dailyTrend.map(item => item.userCount),
                itemStyle: {
                    color: {
                        type: 'linear',
                        x: 0,
                        y: 0,
                        x2: 0,
                        y2: 1,
                        colorStops: [
                            { offset: 0, color: '#fdcb6e' },
                            { offset: 1, color: '#f39c12' }
                        ]
                    }
                },
                barWidth: '40%'
            }
        ]
    }
    // 设置图表配置项
    consultationChart.value.setOption(option)
}
// 用户活跃度趋势
const initUserActivityChart = () => {
    if (!userActivityChartRef.value) return
    if (userActivityChart.value) {
        userActivityChart.value.dispose()
    }
    userActivityChart.value = echarts.init(userActivityChartRef.value)
    // 获取数据
    const activityData = aiData.value.userActivity || []
    // 配置项
    const option = {
        tooltip: {
            trigger: 'axis',
            backgroundColor: 'rgba(255, 255, 255, 0.95)',
            borderColor: '#fab1a0',
            borderWidth: 1,
            textStyle: {
                color: '#2d3436'
            }
        },
        legend: {
            data: ['活跃用户', '新增用户', '日记用户', '咨询用户'],
            top: 6,
            itemWidth: 14,
            textStyle: {
                color: '#636e72'
            }
        },
        grid: {
            left: '3%',
            right: '4%',
            bottom: '3%',
            top: 48,
            containLabel: true
        },
        xAxis: {
            type: 'category',
            data: activityData.map(item => item.date),
            axisLine: {
                lineStyle: {
                    color: 'rgba(244, 162, 97, 0.3)'
                }
            },
            axisLabel: {
                color: '#636e72'
            }
        },
        yAxis: {
            type: 'value',
            axisLabel: {
                color: '#636e72'
            },
            axisLine: {
                lineStyle: {
                    color: 'rgba(244, 162, 97, 0.3)'
                }
            },
            splitLine: {
                lineStyle: {
                    color: 'rgba(244, 162, 97, 0.1)'
                }
            }
        },
        series: [
            {
                name: '活跃用户',
                type: 'line',
                data: activityData.map(item => item.activeUsers),
                smooth: true,
                lineStyle: {
                    width: 3,
                    color: '#a29bfe'
                },
                itemStyle: {
                    color: '#a29bfe'
                },
                areaStyle: {
                    color: {
                        type: 'linear',
                        x: 0,
                        y: 0,
                        x2: 0,
                        y2: 1,
                        colorStops: [
                            { offset: 0, color: 'rgba(162, 155, 254, 0.4)' },
                            { offset: 1, color: 'rgba(162, 155, 254, 0.1)' }
                        ]
                    }
                }
            },
            {
                name: '新增用户',
                type: 'line',
                data: activityData.map(item => item.newUsers),
                smooth: true,
                lineStyle: {
                    width: 3,
                    color: '#fdcb6e'
                },
                itemStyle: {
                    color: '#fdcb6e'
                }
            },
            {
                name: '日记用户',
                type: 'line',
                data: activityData.map(item => item.diaryUsers),
                smooth: true,
                lineStyle: {
                    width: 3,
                    color: '#00b894'
                },
                itemStyle: {
                    color: '#00b894'
                }
            },
            {
                name: '咨询用户',
                type: 'line',
                data: activityData.map(item => item.consultationUsers),
                smooth: true,
                lineStyle: {
                    width: 3,
                    color: '#fab1a0'
                },
                itemStyle: {
                    color: '#fab1a0'
                }
            }
        ]
    }
    // 设置图表配置项
    userActivityChart.value.setOption(option)
}

onMounted(() => {
    getAnalyticsOverview().then(res => {
        aiData.value = res
        initCharts()
    })
})

</script>

<style scoped lang="scss">
// ================== 数据分析 · 靛紫极光玻璃主题（重排布局）==================
.dashboard-container.dashboard-container {
    // 铺满后台内容区，替换为极光渐变背景
    position: relative;
    z-index: 0;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    padding: 26px 30px 40px !important;
    min-height: calc(100vh - 60px) !important;
    background: linear-gradient(135deg, #eef2ff 0%, #f5f3ff 46%, #fdf2f8 100%) !important;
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

    // ============ 布局重排：活跃用户图置顶 → 统计卡居中 → 双图置底 ============
    :deep(.el-row) {
        width: 100%;
        margin-top: 0 !important;
    }

    :deep(.el-row:first-child) {
        // 统计卡：第二行
        order: 2;
        width: 86% !important;
        margin: 0 auto 18px !important;
    }

    :deep(.el-row:nth-child(2)) {
        // 咨询量 + 情感分布：第三行
        order: 3;
    }

    :deep(.el-row:nth-child(3)) {
        // 活跃用户：置顶
        order: 1;
        margin-bottom: 18px !important;
    }

    // ============ 统计卡：统一等宽 2×2 布局，左右边缘对齐 ============
    :deep(.el-row:first-child .el-col:nth-child(1)),
    :deep(.el-row:first-child .el-col:nth-child(2)),
    :deep(.el-row:first-child .el-col:nth-child(3)),
    :deep(.el-row:first-child .el-col:nth-child(4)) {
        flex: 0 0 50% !important;
        max-width: 50% !important;
    }

    // 2×2 布局中，上面两张卡与下面两张卡之间留出垂直间距
    :deep(.el-row:first-child .el-col:nth-child(1)),
    :deep(.el-row:first-child .el-col:nth-child(2)) {
        margin-bottom: 14px;
    }

    // ============ 双图表行：互换顺序 + 45/55 宽度 ============
    :deep(.el-row:nth-child(2)) {
        flex-direction: row-reverse;
    }

    :deep(.el-row:nth-child(2) .el-col:nth-child(1)) {
        flex: 0 0 45% !important;
        max-width: 45% !important;
    }

    :deep(.el-row:nth-child(2) .el-col:nth-child(2)) {
        flex: 0 0 55% !important;
        max-width: 55% !important;
    }

    // ============ 活跃用户图：与统计卡同宽对齐 + 紧凑高度 ============
    :deep(.el-row:nth-child(3) .el-col) {
        flex: 0 0 86% !important;
        max-width: 86% !important;
        margin: 0 auto;
    }

    // ============ 顶部四张统计卡：整卡彩色渐变 ============
    :deep(.el-row:first-child .el-card) {
        position: relative;
        overflow: hidden;
        border: none;
        border-radius: 16px;
        transition: transform .3s ease, box-shadow .3s ease, filter .3s ease;

        // 右下角装饰光圈，增加层次感
        &::after {
            content: '';
            position: absolute;
            right: -40px;
            bottom: -60px;
            width: 130px;
            height: 130px;
            border-radius: 50%;
            background: rgba(255, 255, 255, .13);
            pointer-events: none;
        }
    }

    // 卡片内边距收紧，与原型图卡高一致
    :deep(.el-row:first-child .el-card .el-card__body) {
        position: relative;
        z-index: 1;
        padding: 13px 18px;
    }

    :deep(.el-row:first-child .el-card:hover) {
        transform: translateY(-6px);
        filter: brightness(1.04);
    }

    :deep(.el-row:first-child .el-col:nth-child(1) .el-card) {
        background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
        box-shadow: 0 14px 34px rgba(99, 102, 241, .38);
    }

    :deep(.el-row:first-child .el-col:nth-child(2) .el-card) {
        background: linear-gradient(135deg, #ec4899 0%, #f43f5e 100%);
        box-shadow: 0 14px 34px rgba(236, 72, 153, .38);
    }

    :deep(.el-row:first-child .el-col:nth-child(3) .el-card) {
        background: linear-gradient(135deg, #0ea5e9 0%, #06b6d4 100%);
        box-shadow: 0 14px 34px rgba(14, 165, 233, .38);
    }

    :deep(.el-row:first-child .el-col:nth-child(4) .el-card) {
        background: linear-gradient(135deg, #10b981 0%, #14b8a6 100%);
        box-shadow: 0 14px 34px rgba(16, 185, 129, .38);
    }

    .card-content {
        display: flex;
        align-items: center;
        gap: 13px;
        min-height: 46px;

        .avatar {
            flex-shrink: 0;
            width: 44px;
            height: 44px;
            border-radius: 14px;
            display: flex;
            align-items: center;
            justify-content: center;
            background: rgba(255, 255, 255, .93);
            border: 1px solid rgba(255, 255, 255, .6);
            box-shadow: 0 6px 14px rgba(15, 23, 42, .18), inset 0 -3px 8px rgba(15, 23, 42, .06);

            // 用图标本身作遮罩，再把背景换成彩色渐变 → 白色图标变成彩色图标
            &::before {
                content: '';
                width: 26px;
                height: 26px;
                -webkit-mask: var(--icon-url) center / contain no-repeat;
                mask: var(--icon-url) center / contain no-repeat;
            }

            &.users::before {
                background: linear-gradient(135deg, #6366f1 0%, #a855f7 100%);
            }

            &.like::before {
                background: linear-gradient(135deg, #ec4899 0%, #f43f5e 100%);
            }

            &.comments::before {
                background: linear-gradient(135deg, #0284c7 0%, #06b6d4 100%);
            }

            &.smile::before {
                background: linear-gradient(135deg, #059669 0%, #22c55e 100%);
            }
        }

        .info {
            flex: 1;
            min-width: 0;

            .title {
                font-size: 11.5px;
                font-weight: 500;
                letter-spacing: .5px;
                color: rgba(255, 255, 255, .9);
                margin-bottom: 4px;
            }

            .number {
                font-size: 22px;
                font-weight: 800;
                line-height: 1.05;
                letter-spacing: -.3px;
                color: #fff;
                margin-bottom: 4px;
                text-shadow: 0 2px 10px rgba(15, 23, 42, .2);
            }

            .subtitle-title {
                display: flex;
                align-items: center;
                gap: 5px;
                font-size: 10.5px;
                color: rgba(255, 255, 255, .82);

                &::before {
                    content: '';
                    width: 4px;
                    height: 4px;
                    border-radius: 50%;
                    background: rgba(255, 255, 255, .85);
                    flex-shrink: 0;
                }
            }
        }
    }

    // ============ 图表卡片：玻璃拟态 ============
    :deep(.el-row:nth-child(2) .el-card),
    :deep(.el-row:nth-child(3) .el-card) {
        border-radius: 20px;
        border: 1px solid rgba(255, 255, 255, .9);
        background: rgba(255, 255, 255, .78);
        backdrop-filter: blur(14px);
        box-shadow: 0 12px 32px rgba(99, 102, 241, .12);
    }

    .card-header {
        position: relative;
        padding-left: 16px;
        font-size: 15px;
        font-weight: 800;
        color: #1e1b4b;

        &::before {
            content: '';
            position: absolute;
            left: 0;
            top: 50%;
            transform: translateY(-50%);
            width: 6px;
            height: 18px;
            border-radius: 4px;
            background: linear-gradient(180deg, #6366f1, #ec4899);
        }
    }

    .chart-content {
        padding: 8px 14px 12px;
        height: auto;
        position: relative;
        overflow: hidden;

        canvas {
            width: 100% !important;
            height: 100% !important;
        }

        .consultation-stats {
            display: flex;
            justify-content: space-around;
            margin-bottom: 20px;

            .stat-item {
                text-align: center;
                padding: 10px 26px;
                border-radius: 14px;
                background: linear-gradient(135deg, rgba(238, 242, 255, .9), rgba(253, 242, 248, .9));
                border: 1px solid rgba(99, 102, 241, .15);

                .stat-label {
                    font-size: 12px;
                    color: #6366f1;
                    margin-bottom: 4px;
                }

                .stat-value {
                    font-size: 18px;
                    font-weight: 800;
                    color: #1e1b4b;
                }
            }
        }
    }

    // 活跃用户图：卡片头收紧并加分隔线，取消内部滚动
    :deep(.el-row:nth-child(3) .el-card__header) {
        padding: 12px 18px;
        border-bottom: 1px solid rgba(99, 102, 241, .1);
    }

    :deep(.el-row:nth-child(3) .chart-content) {
        height: auto;
        overflow: hidden;
    }
}
</style>