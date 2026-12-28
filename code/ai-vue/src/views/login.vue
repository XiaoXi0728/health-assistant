<template>
    <div class="container">
        <div class="title">
            <div class="back-home">
            </div>
            <div class="title-text">
                <h2>登录账号</h2>
                <p>进入这片倾听之地，诉说心底思绪。</p>
            </div>
        </div>
        <div class="form-container">
            <el-form ref="ruleFormRef" :model="formData" :rules="rules" label-position="top">
                <el-form-item label="用户名" prop="username">
                    <el-input v-model="formData.username" size="large" placeholder="请输入用户名" />
                </el-form-item>
                <el-form-item label="密码" prop="password">
                    <el-input v-model="formData.password" size="large" placeholder="请输入密码" 
                    type="password" show-password @keyup.enter="submitForm(ruleFormRef)" />
                </el-form-item>
                <el-button class="btn" size="large" type="primary"
                 @click="submitForm(ruleFormRef)" :loading="loading" >登录</el-button>
            </el-form>
            <div class="footer">
                <p>还没有账户？<router-link to="/auth/register">去注册</router-link></p>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { login } from '@/api/admin'
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'

const router = useRouter()
const ruleFormRef = ref()

const formData = reactive({
    username: '',
    password: ''
})
const rules = reactive({
    username: [
        { required: true, message: '请输入用户名', trigger: 'blur' }
    ],
    password: [
        { required: true, message: '请输入密码', trigger: 'blur' }
    ]
})

// loading状态
const loading = ref(false)
// 登录
const submitForm = async (formRef)=>{
    loading.value = true
    if(!formRef) return
    await formRef.validate((valid,fields)=>{
        if(valid){
            login(formData).then(data =>{
                // 判断token是否存在
                if(!data.token){
                    return ElMessage.error('登录失败')
                }
                // 登录成功
                localStorage.setItem('token' ,data.token)
                localStorage.setItem('userInfo',JSON.stringify(data.userInfo))
                ElMessage.success('登录成功')
                // 根据用户角色决定跳转路由
                if(data.userInfo.userType === 2){
                    router.push('/back/dashboard')
                }else{
                    router.push('/')
                }
            })
        }
    })
    loading.value = false
}

</script>

<style scoped lang="scss">
.container {
    width: 400px;
    padding: 36px 40px 28px;
    background: linear-gradient(135deg, rgba(30, 27, 75, 0.72) 0%, rgba(15, 23, 42, 0.88) 100%);
    border: 1px solid rgba(139, 92, 246, 0.28);
    border-radius: 22px;
    box-shadow: 0 16px 48px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(99, 102, 241, 0.1), 0 0 40px rgba(139, 92, 246, 0.08);
    backdrop-filter: blur(24px);
    -webkit-backdrop-filter: blur(24px);

    .title {
        .back-home {
            display: none;
        }

        .title-text {
            text-align: center;

            h2 {
                font-size: 26px;
                font-weight: 800;
                margin: 0 0 6px;
                letter-spacing: 1px;
                background: linear-gradient(135deg, #a78bfa 0%, #38bdf8 100%);
                -webkit-background-clip: text;
                background-clip: text;
                -webkit-text-fill-color: transparent;
                filter: drop-shadow(0 0 12px rgba(167, 139, 250, 0.35));
            }

            p {
                margin: 0;
                font-size: 13px;
                color: rgba(226, 232, 240, 0.6);
                letter-spacing: 0.5px;
            }
        }
    }

    .form-container {
        margin-top: 20px;

        :deep(.el-form-item) {
            margin-bottom: 14px;

            .el-form-item__label {
                color: #c4b5fd;
                font-size: 13px;
                font-weight: 500;
                padding-bottom: 6px !important;
            }

            .el-form-item__error {
                padding-top: 4px;
                color: #fca5a5;
            }
        }

        :deep(.el-input__wrapper) {
            background: rgba(15, 23, 42, 0.75) !important;
            border: 1px solid rgba(139, 92, 246, 0.28) !important;
            border-radius: 12px !important;
            box-shadow: none !important;
            padding: 4px 14px !important;
            transition: all .25s ease;

            &:hover {
                border-color: rgba(139, 92, 246, 0.55) !important;
                background: rgba(30, 27, 75, 0.6) !important;
            }

            &.is-focus {
                border-color: #8b5cf6 !important;
                box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.18) !important;
                background: rgba(30, 27, 75, 0.7) !important;
            }
        }

        :deep(.el-input__inner) {
            color: #f1f5f9;
            font-size: 14px;

            &::placeholder {
                color: #64748b;
            }
        }

        :deep(.el-input__password) {
            color: #a78bfa;
        }

        .btn {
            margin-top: 20px !important;
            width: 100%;
            height: 44px;
            border-radius: 12px !important;
            border: none !important;
            font-size: 15px;
            font-weight: 600;
            letter-spacing: 2px;
            background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%) !important;
            box-shadow: 0 8px 24px rgba(99, 102, 241, 0.45), 0 0 0 1px rgba(139, 92, 246, 0.3);
            transition: all .3s ease;

            &:hover:not(:disabled) {
                transform: translateY(-2px);
                box-shadow: 0 14px 32px rgba(99, 102, 241, 0.55), 0 0 30px rgba(139, 92, 246, 0.35) !important;
            }

            &:active {
                transform: translateY(0);
            }
        }

        .footer {
            padding: 16px 0 0;
            text-align: center;
            font-size: 13px;
            color: rgba(226, 232, 240, 0.55);

            a {
                color: #a78bfa;
                text-decoration: none;
                font-weight: 500;
                margin-left: 4px;
                transition: color .2s ease;

                &:hover {
                    color: #22d3ee;
                    text-shadow: 0 0 8px rgba(34, 211, 238, 0.4);
                }
            }
        }
    }
}
</style>