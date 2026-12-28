<template>
    <div class="backend-layout">
        <el-container class="main-container">
            <Sidebar />
            <el-container>
                <el-header>
                    <Navbar />
                </el-header>
                <el-main class="main-content">
                    <router-view class="content-container" />
                </el-main>
            </el-container>
        </el-container>
    </div>
</template>

<script setup>
import Sidebar from './Sidebar.vue'
import Navbar from './Navbar.vue'

</script>

<style lang="scss" scoped>
.backend-layout {
    height: 100vh;
    .el-header {
        height: 60px !important;
    }

    .main-container {
        height: 100%;

        .content-container {
            padding: 15px;
            background-color: #f1f5f9;
            min-height: calc(100% - 60px);
        }
    }
}
</style>
