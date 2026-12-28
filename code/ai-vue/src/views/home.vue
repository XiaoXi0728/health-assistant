<template>
    <div class="home-container">
        <!-- 动态AI科技背景层 -->
        <div class="bg-grid"></div>
        <div class="bg-glow bg-glow-1"></div>
        <div class="bg-glow bg-glow-2"></div>
        <div class="bg-glow bg-glow-3"></div>
        <div class="bg-particles">
            <span v-for="n in 20" :key="n" class="particle"
                :style="{
                    left: (Math.random() * 100) + '%',
                    top: (Math.random() * 100) + '%',
                    animationDelay: (Math.random() * 6) + 's',
                    animationDuration: (4 + Math.random() * 5) + 's',
                    width: (2 + Math.random() * 4) + 'px',
                    height: (2 + Math.random() * 4) + 'px'
                }"></span>
        </div>

        <div class="content">
            <div class="text">
                <div class="tag">
                    <span class="tag-dot"></span>
                    AI · 心理健康 · 陪伴
                </div>
                <h2 class="title">
                    一场温柔的倾诉<br />
                    <span class="highlight-text">予心灵慰藉</span>
                </h2>
                <p class="description">当深夜辗转，焦虑漫上心头，不必一个人默默煎熬。我们静静等候，认真聆听你的情绪，陪你走过所有心绪起伏。</p>
                <div class="hero-actions">
                    <el-button size="large" class="btn-primary" @click="goToConsultation">敞开心扉，邂逅陪伴</el-button>
                    <el-button size="large" class="btn-ghost" @click="goToEmotionDiary">留存心绪，疏解情绪</el-button>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()

const goToConsultation = () => {
    router.push('/consultation')
}

const goToEmotionDiary = () => {
    router.push('/emotion-diary')
}

</script>

<style scoped lang="scss">
.home-container {
    position: relative;
    overflow: hidden;
    background: linear-gradient(135deg, #0b0d1f 0%, #1a1147 35%, #0f2347 70%, #071a2e 100%);
    color: white;
    padding: 5rem 0;
    height: calc(100vh - 285px);
    display: flex;
    align-items: center;
    justify-content: center;

    // === AI动态科技背景 ===
    .bg-grid {
        position: absolute;
        inset: 0;
        background-image:
            linear-gradient(rgba(99, 102, 241, 0.08) 1px, transparent 1px),
            linear-gradient(90deg, rgba(99, 102, 241, 0.08) 1px, transparent 1px);
        background-size: 60px 60px;
        mask-image: radial-gradient(ellipse at center, black 40%, transparent 80%);
        animation: gridMove 20s linear infinite;
        pointer-events: none;
    }

    .bg-glow {
        position: absolute;
        border-radius: 50%;
        filter: blur(100px);
        opacity: 0.55;
        pointer-events: none;
        animation: breathe 8s ease-in-out infinite;

        &-1 {
            width: 500px; height: 500px;
            background: radial-gradient(circle, rgba(139, 92, 246, 0.7), transparent 70%);
            top: -120px; left: -100px;
        }
        &-2 {
            width: 600px; height: 600px;
            background: radial-gradient(circle, rgba(56, 189, 248, 0.55), transparent 70%);
            bottom: -180px; right: -120px;
            animation-delay: -3s;
        }
        &-3 {
            width: 400px; height: 400px;
            background: radial-gradient(circle, rgba(236, 72, 153, 0.35), transparent 70%);
            top: 40%; left: 50%;
            transform: translate(-50%, -50%);
            animation-delay: -5s;
        }
    }

    .bg-particles {
        position: absolute;
        inset: 0;
        pointer-events: none;

        .particle {
            position: absolute;
            background: radial-gradient(circle, rgba(167, 139, 250, 0.9), rgba(56, 189, 248, 0.4));
            border-radius: 50%;
            box-shadow: 0 0 8px rgba(167, 139, 250, 0.8);
            animation: float 6s ease-in-out infinite;
        }
    }

    // === 主内容 ===
    .content {
        position: relative;
        z-index: 5;
        display: flex;
        justify-content: center;
        align-items: center;

        .text {
            width: 820px;
            text-align: center;

            .tag {
                display: inline-flex;
                align-items: center;
                gap: 8px;
                padding: 6px 16px;
                border-radius: 999px;
                background: rgba(99, 102, 241, 0.15);
                border: 1px solid rgba(139, 92, 246, 0.35);
                color: #a5b4fc;
                font-size: 12px;
                font-weight: 500;
                letter-spacing: 2px;
                margin-bottom: 28px;
                backdrop-filter: blur(10px);

                .tag-dot {
                    width: 6px; height: 6px;
                    background: #34d399;
                    border-radius: 50%;
                    box-shadow: 0 0 8px #34d399;
                    animation: pulse 2s ease-in-out infinite;
                }
            }

            .title {
                font-size: 64px;
                font-weight: 800;
                line-height: 1.25;
                margin-bottom: 24px;
                letter-spacing: 2px;
                color: #fff;

                .highlight-text {
                    background: linear-gradient(135deg, #a78bfa 0%, #38bdf8 50%, #f0abfc 100%);
                    -webkit-background-clip: text;
                    background-clip: text;
                    -webkit-text-fill-color: transparent;
                    filter: drop-shadow(0 0 24px rgba(167, 139, 250, 0.5));
                }
            }

            .description {
                font-size: 17px;
                color: rgba(226, 232, 240, 0.7);
                line-height: 1.8;
                margin-bottom: 40px;
                max-width: 600px;
                margin-left: auto;
                margin-right: auto;
            }

            .hero-actions {
                display: flex;
                gap: 16px;
                justify-content: center;

                .btn-primary {
                    border: none !important;
                    border-radius: 12px !important;
                    padding: 0 32px !important;
                    height: 52px !important;
                    font-weight: 600 !important;
                    letter-spacing: 1px;
                    background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%) !important;
                    box-shadow: 0 8px 24px rgba(99, 102, 241, 0.5), 0 0 0 1px rgba(139, 92, 246, 0.3);
                    transition: all .3s ease;

                    &:hover {
                        transform: translateY(-3px);
                        box-shadow: 0 14px 32px rgba(99, 102, 241, 0.6), 0 0 30px rgba(139, 92, 246, 0.4) !important;
                    }
                }

                .btn-ghost {
                    border-radius: 12px !important;
                    padding: 0 28px !important;
                    height: 52px !important;
                    font-weight: 500 !important;
                    color: #c4b5fd !important;
                    background: rgba(255, 255, 255, 0.05) !important;
                    border: 1px solid rgba(139, 92, 246, 0.4) !important;
                    backdrop-filter: blur(10px);
                    transition: all .3s ease;

                    &:hover {
                        background: rgba(139, 92, 246, 0.15) !important;
                        border-color: #a78bfa !important;
                        color: #fff !important;
                        transform: translateY(-3px);
                    }
                }
            }
        }
    }
}

// === 动画关键帧 ===
@keyframes breathe {
    0%, 100% { opacity: 0.45; transform: scale(1); }
    50%      { opacity: 0.7;  transform: scale(1.08); }
}
@keyframes gridMove {
    0%   { background-position: 0 0; }
    100% { background-position: 60px 60px; }
}
@keyframes float {
    0%, 100% { transform: translateY(0) scale(1); opacity: 0.3; }
    50%      { transform: translateY(-25px) scale(1.3); opacity: 0.9; }
}
@keyframes pulse {
    0%, 100% { opacity: 1; box-shadow: 0 0 4px #34d399; }
    50%      { opacity: 0.6; box-shadow: 0 0 12px #34d399; }
}
</style>
