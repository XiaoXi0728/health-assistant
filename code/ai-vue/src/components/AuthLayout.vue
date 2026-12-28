<template>
    <div class="auth-layout">
        <div class="left-section">
            <div class="content">
                <h2 class="title">心理健康顾问</h2>
                <p class="text">当深夜辗转，焦虑漫上心头，不必一个人默默煎熬。我们静静等候，认真聆听你的情绪，陪你走过所有心绪起伏。</p>
                <div class="robot">
                    <el-image :src="robotImg" alt="robot" style="width: 100px;height: 100px;" />
                </div>
            </div>
        </div>
        <div class="right-section">
            <router-view />
        </div>
    </div>
</template>

<script setup>
const robotImg = new URL('@/assets/images/robot.png', import.meta.url).href

</script>

<style scoped lang="scss">
.auth-layout {
    position: relative;
    display: flex;
    min-height: 100vh;
    overflow: hidden;
    background: linear-gradient(135deg, #0b0d1f 0%, #1a1147 35%, #0f2347 70%, #071a2e 100%);

    // 动态网格层
    &::before {
        content: '';
        position: absolute;
        inset: 0;
        background-image:
            linear-gradient(rgba(99, 102, 241, 0.08) 1px, transparent 1px),
            linear-gradient(90deg, rgba(99, 102, 241, 0.08) 1px, transparent 1px);
        background-size: 60px 60px;
        mask-image: radial-gradient(ellipse at center, black 40%, transparent 80%);
        -webkit-mask-image: radial-gradient(ellipse at center, black 40%, transparent 80%);
        animation: gridMove 20s linear infinite;
        pointer-events: none;
        z-index: 0;
    }

    // 三色发光晕染层
    &::after {
        content: '';
        position: absolute;
        inset: 0;
        background:
            radial-gradient(circle at 15% 20%, rgba(139, 92, 246, 0.45), transparent 55%),
            radial-gradient(circle at 85% 80%, rgba(56, 189, 248, 0.35), transparent 55%),
            radial-gradient(circle at 50% 50%, rgba(236, 72, 153, 0.18), transparent 60%);
        filter: blur(40px);
        animation: breathe 8s ease-in-out infinite;
        pointer-events: none;
        z-index: 0;
    }

    .left-section {
        position: relative;
        z-index: 1;
        display: flex;
        justify-content: center;
        align-items: center;
        flex: 1;
        height: 100vh;
        background: transparent;

        .content {
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;

            .title {
                margin-bottom: 20px;
                font-size: 40px;
                font-weight: 800;
                letter-spacing: 2px;
                background: linear-gradient(135deg, #a78bfa 0%, #38bdf8 50%, #f0abfc 100%);
                -webkit-background-clip: text;
                background-clip: text;
                -webkit-text-fill-color: transparent;
                filter: drop-shadow(0 0 24px rgba(167, 139, 250, 0.4));
            }

            .text {
                margin-bottom: 32px;
                width: 460px;
                font-size: 18px;
                line-height: 1.8;
                color: rgba(226, 232, 240, 0.75);
                text-align: center;
            }

            .robot {
                display: flex;
                justify-content: center;
                align-items: center;
                width: 160px;
                height: 160px;
                border-radius: 50%;
                border: 2px solid rgba(139, 92, 246, 0.4);
                background: radial-gradient(circle, rgba(99, 102, 241, 0.12), transparent 70%);
                box-shadow: 0 0 50px rgba(99, 102, 241, 0.4), inset 0 0 30px rgba(139, 92, 246, 0.15);
                animation: robotBreathe 4s ease-in-out infinite;
                overflow: hidden;

                // 覆盖 el-image 默认尺寸，放大填满圆形容器
                :deep(.el-image) {
                    width: 140px !important;
                    height: 140px !important;
                    border-radius: 50%;
                    overflow: hidden;
                    background: transparent !important;
                }

                :deep(img) {
                    width: 100% !important;
                    height: 100% !important;
                    object-fit: contain;
                    border-radius: 50%;
                }
            }
        }
    }

    .right-section {
        position: relative;
        z-index: 1;
        display: flex;
        justify-content: center;
        align-items: center;
        flex: 1;
        height: 100vh;
        background: transparent;
    }
}

@keyframes gridMove {
    0% { background-position: 0 0; }
    100% { background-position: 60px 60px; }
}

@keyframes breathe {
    0%, 100% { opacity: 0.7; }
    50% { opacity: 1; }
}

@keyframes robotBreathe {
    0%, 100% { transform: scale(1); box-shadow: 0 0 50px rgba(99, 102, 241, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.15); }
    50% { transform: scale(1.04); box-shadow: 0 0 70px rgba(99, 102, 241, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.25); }
}
</style>