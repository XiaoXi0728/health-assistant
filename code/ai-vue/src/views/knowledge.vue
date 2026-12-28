<template>
    <div>
        <PageHead title="心理新知">
            <template #buttons>
                <el-button type="primary" @click="handleEdit({})">新增</el-button>
            </template>
        </PageHead>
        <TableSearch :formItem="formItem" @search="handleSearch" />
        <el-table :data="tableData" style="width: 100%;margin-top: 25px;">
            <!-- 要想实现table宽度根据内容自适应其中一列去掉固定width -->
            <el-table-column label="文章标题" fixed="left">
                <template #default="scope">
                    <div style="display: flex; align-items: center;">
                        <el-icon>
                            <timer />
                        </el-icon>
                        <span style="margin-left: 5px;">{{ scope.row.title }}</span>
                    </div>
                </template>
            </el-table-column>
            <el-table-column label="分类" width="160">
                <template #default="scope">
                    <div style="display: flex; align-items: center;">
                        <el-icon>
                            <timer />
                        </el-icon>
                        <span style="margin-left: 5px;">{{ categoryMap[scope.row.categoryId] }}</span>
                    </div>
                </template>
            </el-table-column>
            <el-table-column prop="authorName" width="120" label="作者" />
            <el-table-column prop="readCount" width="100" label="阅读量" />
            <el-table-column prop="updatedAt" width="150" label="发布时间" />
            <el-table-column label="操作" width="240" fixed="right">
                <template #default="scope">
                    <el-button text type="primary" @click="handleEdit(scope.row)">编辑</el-button>
                    <el-button @click="handlePublish(scope.row)" v-if="scope.row.status === 0 || scope.row.status === 2" text
                        type="success">发布</el-button>
                    <el-button @click="handleUnpublish(scope.row)" v-if="scope.row.status === 1" text type="warning">下线</el-button>
                    <el-button @click="handleDelete(scope.row)" text type="danger">删除</el-button>
                </template>
            </el-table-column>
        </el-table>
        <el-pagination layout="total,sizes,prev,pager,next" :page-sizes="[10, 20, 50]"
            :total="pagination.total" :page-size="pagination.size" :current-page="pagination.currentPage"
            style="margin-top: 20px;" @size-change="handleSizeChange" @current-change="handleChange" />
        <ArticleDialog v-model:modelValue="dialogVisible" :categories="categories" :article="currentArticle"
            @success="handleSuccess" />
    </div>
</template>

<script setup>
import { ref, onMounted, reactive } from 'vue'
import PageHead from '@/components/PageHead.vue'
import TableSearch from '@/components/TableSearch.vue'
import { categoryTree, articlePage, getArticleDetail ,changeArticleStatus,deleteArticle} from '@/api/admin'
import ArticleDialog from '@/components/ArticleDialog.vue'
import {ElMessage ,ElMessageBox} from 'element-plus'

const formItem = [
    { comp: 'input', prop: 'title', label: '文章标题', placeholder: '请输入文章标题' },
    { comp: 'select', prop: 'categoryId', label: '分类', placeholder: '请选择分类', },
    {
        comp: 'select', prop: 'status', label: '状态', placeholder: '请选择状态', options: [
            {
                label: '草稿',
                value: 0
            },
            {
                label: '已发布',
                value: 1
            },
            {
                label: '已下线',
                value: 2
            },
        ]
    },
]

// 列表数据
const tableData = ref([])
// 新增和编辑文章弹窗是否显示
const dialogVisible = ref(false)
const currentArticle = ref(null)
const handleSuccess = ()=>{
    // 关闭弹窗
    dialogVisible.value = false
    // 刷新列表
    handleSearch()

}
// 新增编辑文章
const handleEdit = (row) => {
    if (!row.id) {
        // 新增
        currentArticle.value = null
        dialogVisible.value = true
    } else {
        // 编辑
        getArticleDetail(row.id).then(res => {
            currentArticle.value = res
            dialogVisible.value = true
        })
    }
}
// 发布
const handlePublish = (row)=>{
    ElMessageBox.confirm(`确认发布文章${row.title}吗？`,
        '确认',
        {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'info'
        }
    ).then(()=>{
        changeArticleStatus(row.id,{status:1}).then(res=>{
            ElMessage.success('发布成功')
            handleSearch()
        })
    })
}
// 下线
const handleUnpublish = (row)=>{
    ElMessageBox.confirm(`确认下线文章${row.title}吗？`,
        '确认',
        {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
        }
    ).then(()=>{
        changeArticleStatus(row.id,{status:2}).then(res=>{
            ElMessage.success('下线成功')
            handleSearch()
        })
    })
}
// 删除
const handleDelete = (row)=>{
    ElMessageBox.confirm(`确认删除文章${row.title}吗？`,
        '确认',
        {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'danger'
        }
    ).then(()=>{
        deleteArticle(row.id).then(res=>{
            ElMessage.success('删除成功')
            handleSearch()
        })
    })
}

// 分页参数
const pagination = reactive({
    currentPage: 1,
    size: 10,
    total: 0,
})
const handleSearch = async (formData) => {
    const params = {
        ...pagination,
        ...formData,
    }
    const { records, total } = await articlePage(params)
    tableData.value = records
    pagination.total = total
}

const handleChange = (page) => {
    pagination.currentPage = page
    handleSearch()
}

// 切换每页条数：回到第一页重新查询
const handleSizeChange = (size) => {
    pagination.size = size
    pagination.currentPage = 1
    handleSearch()
}

// 分类映射关系
const categoryMap = reactive({})
// 分类选项
const categories = ref([])
onMounted(async () => {
    const data = await categoryTree()
    // 处理分类映射关系
    categories.value = data.map(item => {
        categoryMap[item.id] = item.categoryName
        return {
            label: item.categoryName,
            value: item.id
        }
    })
    formItem[1].options = categories.value
    // 获取列表
    handleSearch()
})


</script>

<style scoped lang="scss">
// ================== 知识文章 · 青碧极光玻璃主题 ==================
// 根容器（模板为无类名 div，通过内部 PageHead 定位，不改动模板）
div:has(> .page-head) {
    position: relative;
    z-index: 0;
    box-sizing: border-box;
    padding: 24px 28px 36px !important;
    min-height: calc(100vh - 60px) !important;
    background: linear-gradient(135deg, #ecfeff 0%, #f0fdfa 46%, #f5f3ff 100%) !important;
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
        background: #67e8f9;
    }

    &::after {
        width: 400px;
        height: 400px;
        bottom: -150px;
        left: -120px;
        background: #a5b4fc;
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
        background: linear-gradient(180deg, #06b6d4, #14b8a6);
        box-shadow: 0 4px 12px rgba(6, 182, 212, .45);
    }

    :deep(.page-head .page-title) {
        font-size: 26px;
        font-weight: 800;
        letter-spacing: 1px;
        background: linear-gradient(90deg, #0e7490, #0d9488);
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
        box-shadow: 0 8px 26px rgba(6, 182, 212, .1);
    }

    :deep(.el-form-item__label) {
        color: #334155;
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
        --el-table-header-text-color: #0f766e;
        --el-table-text-color: #334155;
        --el-table-row-hover-bg-color: rgba(20, 184, 166, .08);

        border: 1px solid rgba(255, 255, 255, .85);
        background: rgba(255, 255, 255, .55);
        backdrop-filter: blur(10px);
        box-shadow: 0 10px 30px rgba(6, 182, 212, .12);
    }

    :deep(.el-table th.el-table__cell) {
        background: linear-gradient(135deg, #cffafe 0%, #ccfbf1 100%);
        font-weight: 700;
        font-size: 13px;
        letter-spacing: 1px;
    }

    :deep(.el-table__inner-wrapper::before) {
        display: none;
    }

    :deep(.el-table .el-avatar) {
        background: linear-gradient(135deg, #06b6d4, #14b8a6);
        color: #fff;
        font-weight: 700;
        box-shadow: 0 4px 10px rgba(6, 182, 212, .35);
    }

    // 按钮：主题色渐变主按钮 + 玻璃次按钮
    :deep(.el-button--primary:not(.is-text):not(.is-link)) {
        border: none;
        border-radius: 12px;
        background: linear-gradient(135deg, #06b6d4 0%, #14b8a6 100%);
        box-shadow: 0 8px 18px rgba(6, 182, 212, .35);
        font-weight: 600;
        transition: all .25s ease;

        &:hover {
            transform: translateY(-2px);
            box-shadow: 0 12px 24px rgba(6, 182, 212, .45);
            filter: brightness(1.06);
        }

        &:active {
            transform: translateY(0);
        }
    }

    :deep(.el-button--default:not(.is-text)) {
        border-radius: 12px;
        background: rgba(255, 255, 255, .85);
        border-color: rgba(13, 148, 136, .35);
        color: #0f766e;
        transition: all .25s ease;

        &:hover {
            background: #f0fdfa;
            border-color: #14b8a6;
            color: #0d9488;
            transform: translateY(-1px);
        }
    }

    :deep(.el-button.is-text) {
        border-radius: 999px;
        padding: 6px 12px;
        font-weight: 600;

        &:hover {
            background: rgba(20, 184, 166, .1);
        }
    }

    // 分页：玻璃圆片
    :deep(.el-pagination) {
        --el-pagination-text-color: #64748b;
        --el-pagination-button-color: #475569;
        --el-pagination-hover-color: #0d9488;
        justify-content: flex-end;
    }

    :deep(.el-pager li) {
        margin: 0 3px;
        border-radius: 10px;
        font-weight: 600;
        background: rgba(255, 255, 255, .85);
        border: 1px solid rgba(148, 163, 184, .25);

        &.is-active {
            background: linear-gradient(135deg, #06b6d4, #14b8a6);
            border-color: transparent;
            color: #fff;
            box-shadow: 0 4px 12px rgba(6, 182, 212, .4);
        }
    }

    :deep(.el-pagination .btn-prev),
    :deep(.el-pagination .btn-next) {
        border-radius: 10px;
        background: rgba(255, 255, 255, .85);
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
        background: linear-gradient(135deg, #cffafe 0%, #ccfbf1 100%);
    }

    :deep(.el-dialog__title) {
        color: #0f766e;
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
        color: #0f766e;
    }

    :deep(.el-dialog__body) {
        padding: 22px 26px;
    }

    :deep(.el-dialog__footer) {
        padding: 12px 26px 20px;
    }
}
</style>
