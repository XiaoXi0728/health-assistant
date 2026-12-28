<template>
    <div class="articleDetail-container">
        <div class="header-section">
            <div class="header-content">
                <el-image :src="iconUrl" alt="文章封面" style="width: 60px; height: 60px;"></el-image>
                <h1>心理新知详情</h1>
            </div>
        </div>
        <div class="content">
            <div class="diary-card">
                <p class="title">文章信息</p>
                <div class="sub-title">
                    <el-tag type="primary" size="large" class="category-tag">{{ articleDetail.categoryName }}</el-tag>
                    <div class="flex-box">
                        <el-icon>
                            <List />
                        </el-icon>
                        <span>{{ dayjs(articleDetail.updatedAt).format('YYYY-MM-DD') }}</span>
                    </div>
                </div>
                <h1 class="article-title">{{ articleDetail.title }}</h1>
                <div class="summary-content" v-if="articleDetail.summary">
                    <p>{{ articleDetail.summary }}</p>
                </div>
                <div class="flex-box" style="margin-top: 20px;">
                    <div class="flex-box item">
                        <el-icon>
                            <Avatar />
                        </el-icon>
                        <span>{{ articleDetail.authorName }}</span>
                    </div>
                    <div class="flex-box item">
                        <el-icon>
                            <Platform />
                        </el-icon>
                        <span>{{ articleDetail.readCount }} 次阅读</span>
                    </div>
                    <div class="favorite-btn" :class="{ 'is-active': favorited }" @click="toggleFavorite">
                        <el-icon>
                            <StarFilled v-if="favorited" />
                            <Star v-else />
                        </el-icon>
                        <span>{{ favorited ? '已收藏' : '收藏' }}</span>
                    </div>
                </div>
            </div>
            <div class="diary-card">
                <div class="title">正文内容</div>
                <div class="content-wrapper" v-html="formatContent(articleDetail.content)"></div>
                <div class="tags-content" v-if="articleDetail.tagArray && articleDetail.tagArray.length > 0">
                    <h4 class="tags-title">相关标签</h4>
                    <div class="tags-list">
                        <el-tag v-for="tag in articleDetail.tagArray" 
                        type="info" effect="light"
                        :key="tag" class="tag-item">{{ tag }}</el-tag>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { dayjs } from 'element-plus'
import { ElMessage } from 'element-plus'
import { Star, StarFilled } from '@element-plus/icons-vue'
import { getKnowledgeDetail, addFavorite, removeFavorite, getFavoriteStatus } from '@/api/frontend'

const iconUrl = new URL('@/assets/images/book.png', import.meta.url).href

const props = defineProps({
    id: String
})
const formatContent = (content) => {
    if (!content) return ''
    // 基本的格式化
    let formatted = content
        .replace(/\n/g, '<br>')
        .replace(/\*\*(.*)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*)\*/g, '<em>$1</em>')

    return formatted
}

const articleDetail = ref({})
// ================= 收藏 =================
const favorited = ref(false)
const favoriteLoading = ref(false)

const loadFavoriteStatus = () => {
    getFavoriteStatus(props.id).then(res => {
        favorited.value = !!res
    }).catch(() => {})
}

const toggleFavorite = () => {
    if (favoriteLoading.value) return
    favoriteLoading.value = true
    const request = favorited.value ? removeFavorite : addFavorite
    request(props.id).then(() => {
        favorited.value = !favorited.value
        ElMessage.success(favorited.value ? '收藏成功' : '已取消收藏')
    }).finally(() => {
        favoriteLoading.value = false
    })
}

onMounted(() => {
    getKnowledgeDetail(props.id).then(res => {
        articleDetail.value = res
    })
    loadFavoriteStatus()
})

</script>

<style scoped lang="scss">
.articleDetail-container {
    min-height: calc(100vh - 190px);
    background: linear-gradient(135deg, #0b0d1f 0%, #131035 50%, #0a1f3d 100%);
    position: relative;
    padding-bottom: 32px;

    &::before {
        content: '';
        position: absolute;
        inset: 0;
        background-image:
            linear-gradient(rgba(139, 92, 246, 0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(56, 189, 248, 0.04) 1px, transparent 1px);
        background-size: 50px 50px;
        pointer-events: none;
    }

    .flex-box {
        display: flex;
        align-items: center;

        .item {
            margin-right: 12px;
            background: rgba(15, 23, 42, 0.5);
            padding: 6px 12px;
            border-radius: 10px;
            border: 1px solid rgba(139, 92, 246, 0.18);

            .el-icon {
                color: #a78bfa;
            }

            span {
                margin-left: 6px;
                color: #94a3b8;
            }
        }
    }

    .favorite-btn {
        margin-left: auto;
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 7px 16px;
        border-radius: 10px;
        font-size: 13px;
        cursor: pointer;
        user-select: none;
        color: #c4b5fd;
        background: rgba(99, 102, 241, 0.14);
        border: 1px solid rgba(139, 92, 246, 0.35);
        transition: all .25s ease;

        .el-icon {
            color: #c4b5fd;
        }

        &:hover {
            background: rgba(99, 102, 241, 0.26);
            color: #fff;
        }

        &.is-active {
            color: #fbbf24;
            background: rgba(251, 191, 36, 0.12);
            border-color: rgba(251, 191, 36, 0.45);

            .el-icon {
                color: #fbbf24;
            }
        }
    }

    .header-section {
        position: relative;
        z-index: 2;
        background: linear-gradient(135deg, rgba(30, 27, 75, 0.75) 0%, rgba(15, 23, 42, 0.9) 100%);
        border-bottom: 1px solid rgba(139, 92, 246, 0.2);
        color: white;
        padding: 20px 48px;
        backdrop-filter: blur(16px);

        .header-content {
            display: flex;
            align-items: center;
            gap: 12px;
            max-width: 1000px;
            margin: 0 auto;

            h1 {
                margin: 0;
                font-size: 22px;
                font-weight: 800;
                letter-spacing: 2px;
                background: linear-gradient(135deg, #a78bfa 0%, #22d3ee 100%);
                -webkit-background-clip: text;
                -webkit-text-fill-color: transparent;
            }
        }
    }

    .content {
        position: relative;
        z-index: 2;
        margin: 0 auto;
        width: 1000px;
        padding: 28px 0;
        display: flex;
        flex-direction: column;
        gap: 20px;

        .diary-card {
            background: linear-gradient(135deg, rgba(30, 27, 75, 0.72) 0%, rgba(15, 23, 42, 0.88) 100%);
            border: 1px solid rgba(139, 92, 246, 0.22);
            border-radius: 18px;
            padding: 28px 32px;
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
            backdrop-filter: blur(16px);

            .title {
                margin-bottom: 16px;
                font-size: 18px;
                font-weight: 700;
                letter-spacing: 1px;
                color: #c4b5fd;
            }

            .sub-title {
                margin-top: 16px;
                display: flex;
                align-items: center;

                .category-tag {
                    margin-right: 16px;
                }

                .flex-box {
                    color: #94a3b8;
                    font-size: 13px;
                    gap: 5px;
                }
            }

            .article-title {
                font-size: 28px;
                font-weight: 800;
                color: #f1f5f9;
                margin-top: 24px;
                margin-bottom: 14px;
                line-height: 1.4;
            }

            .summary-content {
                background: linear-gradient(135deg, rgba(99, 102, 241, 0.12), rgba(34, 211, 238, 0.08));
                border-left: 4px solid #8b5cf6;
                padding: 14px 18px;
                border-radius: 0 12px 12px 0;
                position: relative;

                p {
                    color: #cbd5e1;
                    line-height: 1.7;
                    margin: 0;
                }
            }

            .content-wrapper {
                font-size: 15px;
                color: #cbd5e1;
                line-height: 1.85;

                :deep(p) {
                    margin-bottom: 14px;
                }

                :deep(h1),
                :deep(h2),
                :deep(h3),
                :deep(h4),
                :deep(h5),
                :deep(h6) {
                    margin: 22px 0 12px;
                    color: #e2e8f0;
                    font-weight: 700;
                }

                :deep(h2) {
                    font-size: 20px;
                    border-bottom: 1px solid rgba(139, 92, 246, 0.3);
                    padding-bottom: 6px;
                }

                :deep(h3) {
                    font-size: 17px;
                }

                :deep(ul),
                :deep(ol) {
                    padding-left: 22px;
                    margin-bottom: 14px;
                }

                :deep(li) {
                    margin-bottom: 6px;
                }

                :deep(strong) {
                    color: #a5b4fc;
                }

                :deep(em) {
                    color: #67e8f9;
                    font-style: normal;
                }
            }

            .tags-content {
                margin-top: 24px;
                padding-top: 18px;
                border-top: 1px solid rgba(139, 92, 246, 0.2);

                .tags-title {
                    margin-bottom: 12px;
                    font-size: 15px;
                    font-weight: 600;
                    color: #c4b5fd;
                    letter-spacing: 1px;
                }

                .tags-list {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 10px;
                }
            }
        }

        :deep(.el-tag) {
            background: rgba(99, 102, 241, 0.18) !important;
            border: 1px solid rgba(139, 92, 246, 0.4) !important;
            color: #c4b5fd !important;
            border-radius: 8px !important;
        }

        :deep(.el-tag--info) {
            background: rgba(15, 23, 42, 0.7) !important;
            border-color: rgba(56, 189, 248, 0.3) !important;
            color: #7dd3fc !important;
        }
    }
}
</style>