<template>
    <div class="diary-page">
        <!-- 顶部标题横幅 -->
        <div class="page-hero">
            <div class="hero-bg"></div>
            <div class="hero-inner">
                <div class="hero-left">
                    <div class="hero-icon-wrap">
                        <el-image :src="iconUrl" alt="情绪图标" />
                    </div>
                    <div class="hero-text">
                        <h1>情绪日记</h1>
                        <p>记录每一份心情，让情绪被温柔看见</p>
                    </div>
                </div>
                <div class="hero-right">
                    <div class="hero-date">
                        <div class="date-num">{{ todayDay }}</div>
                        <div class="date-meta">
                            <div class="date-month">{{ todayMonth }}</div>
                            <div class="date-week">{{ todayWeek }}</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- 主体双栏 -->
        <div class="page-body">
            <!-- 左栏：情绪选择区 -->
            <div class="emotion-col">
                <!-- 情绪评分 + 主要情绪 合并成一张大卡 -->
                <div class="emotion-card">
                    <div class="card-head">
                        <span class="card-emoji">🎭</span>
                        <span class="card-title">此刻的心情</span>
                    </div>

                    <!-- 大星评分 -->
                    <div class="score-row">
                        <div class="score-label">
                            <span class="score-num">{{ diaryForm.moodScore || '--' }}</span>
                            <span class="score-sub">/ 10</span>
                        </div>
                        <div class="score-rate">
                            <el-rate v-model="diaryForm.moodScore" :texts="emotionStatus" show-text :max="10" size="large" />
                        </div>
                    </div>

                    <!-- 情绪表情网格 -->
                    <div class="emotion-grid">
                        <div v-for="emotion in emotionOptions" :key="emotion.name" class="emotion-tile"
                            @click="selectEmotion(emotion.name)"
                            :class="{ selected: emotion.name === diaryForm.dominantEmotion }">
                            <el-image :src="emotion.url" class="tile-img" alt="情绪" />
                            <div class="tile-name">{{ emotion.name }}</div>
                            <div class="tile-ring"></div>
                        </div>
                    </div>
                </div>

                <!-- 生活指标小卡 -->
                <div class="indicators-card">
                    <div class="card-head">
                        <span class="card-emoji">🌿</span>
                        <span class="card-title">生活状态</span>
                    </div>
                    <div class="ind-row">
                        <div class="ind-item">
                            <div class="ind-icon">😴</div>
                            <div class="ind-body">
                                <div class="ind-label">睡眠质量</div>
                                <el-select v-model="diaryForm.sleepQuality" placeholder="选择" class="ind-select">
                                    <el-option label="很差" :value="1" />
                                    <el-option label="较差" :value="2" />
                                    <el-option label="一般" :value="3" />
                                    <el-option label="良好" :value="4" />
                                    <el-option label="优秀" :value="5" />
                                </el-select>
                            </div>
                        </div>
                        <div class="ind-item">
                            <div class="ind-icon">⚡</div>
                            <div class="ind-body">
                                <div class="ind-label">压力水平</div>
                                <el-select v-model="diaryForm.stressLevel" placeholder="选择" class="ind-select">
                                    <el-option label="很低" :value="1" />
                                    <el-option label="较低" :value="2" />
                                    <el-option label="中等" :value="3" />
                                    <el-option label="较高" :value="4" />
                                    <el-option label="很高" :value="5" />
                                </el-select>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 右栏：详细记录区 -->
            <div class="record-col">
                <div class="record-card">
                    <div class="card-head">
                        <span class="card-emoji">📝</span>
                        <span class="card-title">今日记录</span>
                    </div>

                    <div class="form-block">
                        <div class="form-label">
                            <span class="label-dot"></span>
                            情绪触发因素
                        </div>
                        <el-input v-model="diaryForm.emotionTriggers" placeholder="今天有什么事情影响了您的情绪？"
                            type="textarea" show-word-limit :rows="3" maxlength="1000" />
                    </div>

                    <div class="form-block">
                        <div class="form-label">
                            <span class="label-dot"></span>
                            今日感想
                        </div>
                        <el-input v-model="diaryForm.diaryContent" placeholder="今天您的感想是……"
                            type="textarea" show-word-limit :rows="6" maxlength="2000" />
                    </div>

                    <div class="form-actions">
                        <el-button class="btn-reset" @click="resetForm">
                            <el-icon><RefreshLeft /></el-icon>
                            重置
                        </el-button>
                        <el-button type="primary" class="btn-submit" @click="submitForm">
                            <el-icon><Promotion /></el-icon>
                            提交今日心情
                        </el-button>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { dayjs, ElMessage } from 'element-plus'
import { RefreshLeft, Promotion } from '@element-plus/icons-vue'
import { submitEmotion } from '@/api/frontend'

const iconUrl = ref(new URL('@/assets/images/like.png', import.meta.url).href)

const emotionStatus = ['绝望崩溃', '消沉抑郁', '焦虑烦躁',
    '低落不悦', '平静淡然', '轻松惬意', '愉悦舒心',
    '欢欣满足', '兴奋欣喜', '极致幸福']

const emotionOptions = [
    { name: '开心', url: new URL('@/assets/images/开心.png', import.meta.url).href },
    { name: '平静', url: new URL('@/assets/images/平静.png', import.meta.url).href },
    { name: '焦虑', url: new URL('@/assets/images/焦虑.png', import.meta.url).href },
    { name: '悲伤', url: new URL('@/assets/images/悲伤.png', import.meta.url).href },
    { name: '兴奋', url: new URL('@/assets/images/兴奋.png', import.meta.url).href },
    { name: '疲惫', url: new URL('@/assets/images/疲惫.png', import.meta.url).href },
    { name: '惊讶', url: new URL('@/assets/images/惊讶.png', import.meta.url).href },
    { name: '困惑', url: new URL('@/assets/images/困惑.png', import.meta.url).href },
]

const selectEmotion = (emotion) => { diaryForm.dominantEmotion = emotion }

const diaryForm = reactive({
    diaryDate: dayjs().format('YYYY-MM-DD'),
    moodScore: null,
    dominantEmotion: '',
    emotionTriggers: '',
    diaryContent: '',
    sleepQuality: null,
    stressLevel: null
})

const resetForm = () => {
    Object.assign(diaryForm, {
        diaryDate: dayjs().format('YYYY-MM-DD'),
        moodScore: null, dominantEmotion: '',
        emotionTriggers: '', diaryContent: '',
        sleepQuality: null, stressLevel: null
    })
}
const submitForm = () => {
    if (!diaryForm.moodScore) { ElMessage.error('请选择您的情绪评分'); return }
    submitEmotion(diaryForm).then(() => { ElMessage.success('提交成功'); resetForm() }).catch(() => {})
}

// 顶部日期显示
const todayDay = dayjs().format('DD')
const todayMonth = dayjs().format('YYYY年MM月')
const weekMap = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']
const todayWeek = weekMap[dayjs().day()]
</script>

<style scoped lang="scss">
.diary-page {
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

    // ========= 顶部横幅 =========
    .page-hero {
        position: relative;
        background: linear-gradient(135deg, rgba(30, 27, 75, 0.7) 0%, rgba(15, 23, 42, 0.85) 100%);
        border-bottom: 1px solid rgba(139, 92, 246, 0.2);
        overflow: hidden;

        .hero-bg {
            position: absolute; inset: 0;
            background: radial-gradient(circle at 30% 50%, rgba(139, 92, 246, 0.2), transparent 60%),
                        radial-gradient(circle at 80% 30%, rgba(34, 211, 238, 0.15), transparent 50%);
        }
        .hero-inner {
            position: relative; z-index: 2;
            max-width: 1200px; margin: 0 auto;
            padding: 28px 32px;
            display: flex; justify-content: space-between; align-items: center;
        }

        .hero-left { display: flex; align-items: center; gap: 18px;
            .hero-icon-wrap {
                width: 56px; height: 56px; border-radius: 16px;
                background: linear-gradient(135deg, #22d3ee, #6366f1);
                display: flex; align-items: center; justify-content: center;
                box-shadow: 0 0 24px rgba(99, 102, 241, 0.5);
                img { width: 36px; height: 36px; }
            }
            h1 {
                margin: 0; font-size: 26px; font-weight: 800; letter-spacing: 2px;
                background: linear-gradient(135deg, #a78bfa 0%, #22d3ee 100%);
                -webkit-background-clip: text; -webkit-text-fill-color: transparent;
            }
            p { margin: 6px 0 0; font-size: 13px; color: #94a3b8; letter-spacing: 1px; }
        }

        .hero-right {
            .hero-date {
                display: flex; align-items: center; gap: 12px;
                background: rgba(15, 23, 42, 0.6);
                border: 1px solid rgba(139, 92, 246, 0.25);
                border-radius: 14px; padding: 10px 18px;
                backdrop-filter: blur(10px);

                .date-num {
                    font-size: 36px; font-weight: 800; line-height: 1;
                    background: linear-gradient(135deg, #a78bfa, #22d3ee);
                    -webkit-background-clip: text; -webkit-text-fill-color: transparent;
                }
                .date-meta {
                    .date-month { font-size: 13px; font-weight: 600; color: #c4b5fd; }
                    .date-week { font-size: 11px; color: #64748b; margin-top: 2px; letter-spacing: 1px; }
                }
            }
        }
    }

    // ========= 主体 =========
    .page-body {
        position: relative; z-index: 2;
        max-width: 1200px; margin: 0 auto;
        padding: 28px 32px 0;
        display: grid;
        grid-template-columns: 480px 1fr;
        gap: 24px;
    }

    // ========= 左栏 =========
    .emotion-col { display: flex; flex-direction: column; gap: 20px; }

    .emotion-card, .indicators-card, .record-card {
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
    }

    // 评分
    .score-row {
        display: flex; align-items: center; gap: 20px;
        padding-bottom: 18px; margin-bottom: 18px;
        border-bottom: 1px dashed rgba(139, 92, 246, 0.15);

        .score-label {
            display: flex; align-items: baseline; gap: 2px;
            .score-num { font-size: 42px; font-weight: 800;
                background: linear-gradient(135deg, #a78bfa, #22d3ee);
                -webkit-background-clip: text; -webkit-text-fill-color: transparent; line-height: 1;
            }
            .score-sub { font-size: 14px; color: #64748b; }
        }
        .score-rate {
            :deep(.el-rate__text) { color: #c4b5fd !important; font-weight: 500 !important; }
            :deep(.el-rate__item) { font-size: 22px !important; }
        }
    }

    // 情绪网格
    .emotion-grid {
        display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px;

        .emotion-tile {
            position: relative;
            padding: 14px 8px;
            background: rgba(15, 23, 42, 0.5);
            border: 1px solid rgba(139, 92, 246, 0.15);
            border-radius: 14px; text-align: center; cursor: pointer;
            transition: all .3s ease;
            overflow: hidden;

            .tile-img { width: 40px; height: 40px; margin-bottom: 6px; transition: transform .3s ease; }
            .tile-name { font-size: 12px; color: #94a3b8; font-weight: 500; }

            &:hover {
                border-color: rgba(139, 92, 246, 0.5);
                background: rgba(99, 102, 241, 0.12);
                transform: translateY(-3px);
                .tile-img { transform: scale(1.1); }
            }
            &.selected {
                border-color: #22d3ee;
                background: rgba(34, 211, 238, 0.12);
                box-shadow: 0 6px 20px rgba(34, 211, 238, 0.3), inset 0 0 24px rgba(34, 211, 238, 0.1);
                .tile-name { color: #67e8f9; font-weight: 600; }
                .tile-ring {
                    position: absolute; top: -20%; right: -20%;
                    width: 60px; height: 60px; border-radius: 50%;
                    background: radial-gradient(circle, rgba(34, 211, 238, 0.4), transparent 70%);
                }
            }
        }
    }

    // 生活指标
    .indicators-card {
        .ind-row { display: flex; flex-direction: column; gap: 12px; }
        .ind-item {
            display: flex; align-items: center; gap: 12px;
            padding: 12px 14px;
            background: rgba(15, 23, 42, 0.4);
            border: 1px solid rgba(139, 92, 246, 0.12);
            border-radius: 12px;

            .ind-icon { font-size: 24px; }
            .ind-body { flex: 1; display: flex; align-items: center; justify-content: space-between; }
            .ind-label { font-size: 13px; color: #c4b5fd; font-weight: 500; }

            .ind-select {
                width: 130px;
                :deep(.el-select__wrapper) {
                    background: rgba(30, 41, 59, 0.8) !important;
                    border: 1px solid rgba(139, 92, 246, 0.25) !important;
                    box-shadow: none !important; border-radius: 8px !important;
                }
                :deep(.el-select__placeholder), :deep(.el-select__selected-item) { color: #e2e8f0 !important; font-size: 13px; }
            }
        }
    }

    // ========= 右栏 =========
    .record-col { display: flex; }

    .record-card { flex: 1; display: flex; flex-direction: column; }

    .form-block { margin-bottom: 18px;
        :deep(.el-textarea__inner) {
            background: rgba(30, 41, 59, 0.8) !important;
            border: 1px solid rgba(139, 92, 246, 0.25) !important;
            border-radius: 12px !important; color: #e2e8f0 !important;
            box-shadow: none !important; resize: none;
            font-size: 14px; line-height: 1.7;
            &:focus { border-color: #6366f1 !important; box-shadow: 0 0 0 2px rgba(99, 102, 241, 0.2) !important; }
            &::placeholder { color: #64748b; }
        }
    }
    .form-label {
        display: flex; align-items: center; gap: 8px;
        font-size: 13px; font-weight: 600; color: #c4b5fd;
        margin-bottom: 10px; letter-spacing: 1px;

        .label-dot {
            width: 6px; height: 6px; border-radius: 50%;
            background: linear-gradient(135deg, #a78bfa, #22d3ee);
            box-shadow: 0 0 8px rgba(167, 139, 250, 0.6);
        }
    }

    .form-actions {
        margin-top: auto; padding-top: 18px;
        display: flex; justify-content: flex-end; gap: 12px;

        .btn-reset {
            border-radius: 10px !important;
            background: rgba(255, 255, 255, 0.04) !important;
            border: 1px solid rgba(139, 92, 246, 0.35) !important;
            color: #94a3b8 !important;
            &:hover { color: #c4b5fd !important; border-color: #a78bfa !important; }
        }
        .btn-submit {
            border: none !important; border-radius: 12px !important;
            background: linear-gradient(135deg, #22d3ee 0%, #6366f1 100%) !important;
            box-shadow: 0 6px 20px rgba(99, 102, 241, 0.5);
            font-weight: 600 !important; letter-spacing: 1px;
            &:hover { transform: translateY(-2px); box-shadow: 0 10px 28px rgba(99, 102, 241, 0.6) !important; }
        }
    }
}
</style>
