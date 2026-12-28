<template>
    <div class="knowledge-page">
        <!-- 顶部标题横幅 -->
        <div class="page-hero">
            <div class="hero-bg"></div>
            <div class="hero-inner">
                <div class="hero-left">
                    <div class="hero-icon-wrap">
                        <el-image :src="iconUrl" alt="知识库图标" />
                    </div>
                    <div class="hero-text">
                        <h1>心理知识库</h1>
                        <p>阅读、学习、疗愈 —— 与专业知识同行</p>
                    </div>
                </div>
                <div class="hero-right">
                    <div class="stat-chip">
                        <span class="stat-num">{{ articleList.length }}</span>
                        <span class="stat-label">篇文章</span>
                    </div>
                </div>
            </div>
        </div>

        <div class="page-body">
            <!-- 热门推荐横条 -->
            <div class="recommend-strip" v-if="recommendList.length > 0">
                <div class="strip-head">
                    <span class="strip-icon">🔥</span>
                    <span class="strip-title">热门推荐</span>
                    <span class="strip-sub">大家都在看</span>
                </div>
                <div class="strip-scroll">
                    <div v-for="item in recommendList" :key="item.id" class="rec-card" @click="goToArticle(item.id)">
                        <div class="rec-cover">
                            <el-image :src="getImage(item.coverImage)" fit="cover" />
                            <div class="rec-rank">🔥 TOP</div>
                        </div>
                        <div class="rec-info">
                            <h4>{{ item.title }}</h4>
                            <div class="rec-meta">
                                <span>👁 {{ item.readCount }} 阅读</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 文章网格 -->
            <div class="article-grid">
                <div v-for="item in articleList" :key="item.id" class="article-card" @click="goToArticle(item.id)">
                    <div class="card-cover">
                        <el-image :src="getImage(item.coverImage)" fit="cover" />
                        <div class="card-tag">{{ item.categoryName }}</div>
                    </div>
                    <div class="card-body">
                        <h3 class="card-title">{{ item.title }}</h3>
                        <div class="card-meta">
                            <span>
                                <el-icon><Avatar /></el-icon>
                                {{ item.authorName }}
                            </span>
                            <span>
                                <el-icon><List /></el-icon>
                                {{ dayjs(item.updatedAt).format('MM-DD') }}
                            </span>
                            <span>
                                <el-icon><Platform /></el-icon>
                                {{ item.readCount }}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 分页 -->
            <div class="pagination-wrapper">
                <el-pagination margin-top="20px" :page-size="pagination.size" layout="prev, pager, next"
                    :total="pagination.total" @change="handleChange" />
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { getKnowledgeList } from '@/api/frontend'
import dayjs from 'dayjs'
import { useRouter } from 'vue-router'
import { fileBaseUrl } from '@/config/index'

const router = useRouter()

const iconUrl = new URL('@/assets/images/book.png', import.meta.url).href

const recommendList = ref([])
const pagination = reactive({ currentPage: 1, size: 10, total: 0 })
const articleList = ref([])

const getPageList = () => {
    const params = { sortField: 'publishedAt', sortDirection: 'desc', ...pagination }
    getKnowledgeList(params).then(res => { articleList.value = res.records; pagination.total = res.total })
}

const getImage = (url) => {
    return url ? fileBaseUrl + url : 'https://file.itndedu.com/psychology_ai.png'
}
const handleChange = (page) => { pagination.currentPage = page; getPageList() }
const goToArticle = (id) => { router.push(`/knowledge/article/${id}`) }

onMounted(() => {
    getPageList()
    getKnowledgeList({ sortField: 'readCount', sortDirection: 'desc', currentPage: 1, size: 5 })
        .then(res => { recommendList.value = res.records })
})
</script>

<style scoped lang="scss">
.knowledge-page {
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

    .page-hero {
        position: relative;
        background: linear-gradient(135deg, rgba(30, 27, 75, 0.7) 0%, rgba(15, 23, 42, 0.85) 100%);
        border-bottom: 1px solid rgba(139, 92, 246, 0.2);
        overflow: hidden;

        .hero-bg {
            position: absolute; inset: 0;
            background: radial-gradient(circle at 20% 50%, rgba(34, 211, 238, 0.2), transparent 60%),
                        radial-gradient(circle at 85% 40%, rgba(139, 92, 246, 0.2), transparent 55%);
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
                img { width: 32px; height: 32px; }
            }
            h1 {
                margin: 0; font-size: 26px; font-weight: 800; letter-spacing: 2px;
                background: linear-gradient(135deg, #a78bfa 0%, #22d3ee 100%);
                -webkit-background-clip: text; -webkit-text-fill-color: transparent;
            }
            p { margin: 6px 0 0; font-size: 13px; color: #94a3b8; letter-spacing: 1px; }
        }

        .stat-chip {
            display: flex; align-items: baseline; gap: 4px;
            background: rgba(15, 23, 42, 0.6);
            border: 1px solid rgba(139, 92, 246, 0.25);
            border-radius: 14px; padding: 10px 20px;
            backdrop-filter: blur(10px);
            .stat-num { font-size: 28px; font-weight: 800; color: #a78bfa; }
            .stat-label { font-size: 12px; color: #64748b; letter-spacing: 1px; }
        }
    }

    .page-body {
        position: relative; z-index: 2;
        max-width: 1200px; margin: 0 auto;
        padding: 28px 32px 0;
        display: flex; flex-direction: column; gap: 28px;
    }

    // ========= 热门推荐 =========
    .recommend-strip {
        background: linear-gradient(135deg, rgba(30, 27, 75, 0.65) 0%, rgba(15, 23, 42, 0.82) 100%);
        border: 1px solid rgba(245, 158, 11, 0.25);
        border-radius: 20px; padding: 18px 20px 20px;
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
        backdrop-filter: blur(16px);

        .strip-head {
            display: flex; align-items: center; gap: 6px; margin-bottom: 14px;
            .strip-icon { font-size: 18px; }
            .strip-title { font-size: 15px; font-weight: 700; color: #fcd34d; letter-spacing: 1px; }
            .strip-sub { font-size: 11px; color: #64748b; margin-left: auto; letter-spacing: 1px; }
        }

        .strip-scroll {
            display: flex; gap: 14px; overflow-x: auto; padding-bottom: 6px;
            &::-webkit-scrollbar { height: 4px; }
            &::-webkit-scrollbar-thumb { background: rgba(245, 158, 11, 0.3); border-radius: 2px; }

            .rec-card {
                flex-shrink: 0; width: 200px; cursor: pointer;
                border-radius: 14px; overflow: hidden;
                background: rgba(15, 23, 42, 0.6);
                border: 1px solid rgba(245, 158, 11, 0.15);
                transition: all .3s ease;

                &:hover {
                    transform: translateY(-4px);
                    border-color: rgba(245, 158, 11, 0.5);
                    box-shadow: 0 12px 28px rgba(245, 158, 11, 0.2);
                }

                .rec-cover {
                    position: relative; height: 100px;
                    :deep(.el-image) { width: 100%; height: 100%; }
                    .rec-rank {
                        position: absolute; top: 8px; left: 8px;
                        font-size: 11px; font-weight: 700; padding: 3px 8px;
                        background: rgba(245, 158, 11, 0.9); color: #000;
                        border-radius: 6px; letter-spacing: 1px;
                    }
                }
                .rec-info { padding: 10px 12px;
                    h4 {
                        font-size: 13px; font-weight: 600; color: #f1f5f9;
                        margin: 0 0 6px; line-height: 1.4;
                        display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical;
                        overflow: hidden;
                    }
                    .rec-meta { font-size: 11px; color: #64748b; }
                }
            }
        }
    }

    // ========= 文章网格 =========
    .article-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 18px;

        .article-card {
            background: linear-gradient(135deg, rgba(30, 27, 75, 0.65) 0%, rgba(15, 23, 42, 0.85) 100%);
            border: 1px solid rgba(139, 92, 246, 0.15);
            border-radius: 16px; overflow: hidden;
            cursor: pointer; transition: all .3s ease;

            &:hover {
                transform: translateY(-5px);
                border-color: rgba(34, 211, 238, 0.4);
                box-shadow: 0 16px 36px rgba(99, 102, 241, 0.25);

                .card-cover::after { opacity: 0; }
            }

            .card-cover {
                position: relative; height: 140px; overflow: hidden;
                :deep(.el-image) { width: 100%; height: 100%; transition: transform .5s ease; }
                &:hover :deep(.el-image) { transform: scale(1.06); }
                &::after {
                    content: ''; position: absolute; inset: 0;
                    background: linear-gradient(180deg, transparent 30%, rgba(15, 23, 42, 0.4) 100%);
                    transition: opacity .3s ease;
                }

                .card-tag {
                    position: absolute; top: 10px; left: 10px; z-index: 2;
                    font-size: 11px; font-weight: 600; padding: 4px 10px;
                    background: rgba(99, 102, 241, 0.85); color: #fff;
                    border-radius: 6px; letter-spacing: 1px;
                    backdrop-filter: blur(6px);
                }
            }

            .card-body { padding: 14px 16px 16px;
                .card-title {
                    font-size: 15px; font-weight: 600; color: #f1f5f9;
                    margin: 0 0 10px; line-height: 1.5;
                    display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical;
                    overflow: hidden;
                }
                .card-meta {
                    display: flex; gap: 14px; font-size: 11px; color: #64748b;
                    span { display: flex; align-items: center; gap: 4px; }
                }
            }
        }
    }

    // ========= 分页 =========
    .pagination-wrapper {
        display: flex; justify-content: center; padding-top: 10px;

        :deep(.el-pager li), :deep(.btn-prev), :deep(.btn-next) {
            background: rgba(30, 27, 75, 0.6) !important;
            border: 1px solid rgba(139, 92, 246, 0.22) !important;
            color: #c4b5fd !important;
            border-radius: 10px !important;
        }
        :deep(.el-pager li.is-active) {
            background: linear-gradient(135deg, #22d3ee, #6366f1) !important;
            color: #fff !important;
            box-shadow: 0 4px 14px rgba(99, 102, 241, 0.5);
        }
    }
}
</style>
