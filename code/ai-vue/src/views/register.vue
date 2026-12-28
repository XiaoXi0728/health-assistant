<template>
    <div class="container">
        <div class="title">
            <div class="title-text">
                <h2>注册账号</h2>
                <p>开启 AI 陪伴对话，倾诉心事，获得暖心支持。</p>
            </div>
        </div>
        <div class="form-container">
            <el-form label-position="right" label-width="80px" :model="formData" :rules="rules" ref="submitFormRef">
                <el-form-item label="用户名" prop="username">
                    <el-input v-model="formData.username" placeholder="请输入用户名" size="large" />
                </el-form-item>
                <el-form-item label="邮箱" prop="email">
                    <el-input v-model="formData.email" type="email" placeholder="请输入邮箱" size="large" />
                </el-form-item>
                <el-form-item label="昵称" prop="nickname">
                    <el-input v-model="formData.nickname" placeholder="请输入昵称(可选)" size="large" />
                </el-form-item>
                <el-form-item label="手机号" prop="phone">
                    <el-input v-model="formData.phone" placeholder="请输入手机号(可选)" size="large" />
                </el-form-item>
                <el-form-item label="密码" prop="password">
                    <el-input v-model="formData.password" type="password" show-password placeholder="请输入密码"
                        size="large" />
                </el-form-item>
                <el-form-item label="确认密码" prop="confirmPassword">
                    <el-input v-model="formData.confirmPassword" type="password" placeholder="请再次输入密码" size="large" />
                </el-form-item>
                <el-form-item>
                    <el-button class="btn" type="primary" @click="submitForm(submitFormRef)">注册</el-button>
                </el-form-item>
            </el-form>
            <div class="footer">
                <p>已有账户？<router-link to="/auth/login">去登录</router-link></p>
            </div>
        </div>
    </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { register } from '@/api/frontend'
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'

const router = useRouter()
// 注册表单数据
const formData = reactive({
    username: '',
    password: '',
    email: '',
    phone: '',
    gender: 0,
    userType: 1,  // 1:用户 2:管理员
    nickname: '',
    confirmPassword: ''
})
// 注册表单验证规则
const rules = reactive({
    username: [
        { required: true, message: '请输入用户名', trigger: 'blur' }
    ],
    password: [
        { required: true, message: '请输入密码', trigger: 'blur' }
    ],
    email: [
        { required: true, message: '请输入邮箱', trigger: 'blur' }
    ],
    confirmPassword: [
        { required: true, message: '请再次输入密码', trigger: 'blur' },
        {
            validator: (rule, value, callback) => {
                if (value !== formData.password) {
                    callback(new Error('两次输入密码不一致'))
                } else {
                    callback()
                }
            }, trigger: 'blur'
        }
    ],
})
//表单提交
const submitFormRef = ref(null)
//注册表单提交
const submitForm = async (formEl) => {
    if (!formEl) return
    formEl.validate(async (valid) => {
        register(formData).then(({ data }) => {
            if (!data) {
                ElMessage.success('注册成功')
                router.push('/auth/login')
            }
            if(data.code === 'BUSINESS_ERROR'){
                ElMessage.error(data.message)
            }
        })
    })
}

</script>

<style scoped lang="scss">
.container {
    width: 440px;
    padding: 28px 32px 22px;
    background: linear-gradient(135deg, rgba(30, 27, 75, 0.72) 0%, rgba(15, 23, 42, 0.88) 100%);
    border: 1px solid rgba(139, 92, 246, 0.28);
    border-radius: 22px;
    box-shadow: 0 16px 48px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(99, 102, 241, 0.1), 0 0 40px rgba(139, 92, 246, 0.08);
    backdrop-filter: blur(24px);
    -webkit-backdrop-filter: blur(24px);

    .flex-box {
        display: flex;
        align-items: center;
    }

    .title {
        .title-text {
            text-align: center;

            h2 {
                font-size: 22px;
                font-weight: 800;
                margin: 0 0 4px;
                letter-spacing: 1px;
                background: linear-gradient(135deg, #a78bfa 0%, #38bdf8 100%);
                -webkit-background-clip: text;
                background-clip: text;
                -webkit-text-fill-color: transparent;
                filter: drop-shadow(0 0 12px rgba(167, 139, 250, 0.35));
            }

            p {
                margin: 0;
                font-size: 12px;
                color: rgba(226, 232, 240, 0.6);
                letter-spacing: 0.5px;
                line-height: 1.4;
            }
        }
    }

    .form-container {
        margin-top: 16px;

        :deep(.el-form-item) {
            margin-bottom: 10px;

            .el-form-item__label {
                color: #c4b5fd;
                font-size: 12px;
                font-weight: 500;
            }

            .el-form-item__error {
                padding-top: 1px;
                font-size: 11px;
                color: #fca5a5;
            }
        }

        :deep(.el-input__wrapper) {
            background: rgba(15, 23, 42, 0.75) !important;
            border: 1px solid rgba(139, 92, 246, 0.28) !important;
            border-radius: 8px !important;
            box-shadow: none !important;
            padding: 0 10px !important;
            height: 34px !important;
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
            font-size: 12px;
            height: 34px !important;

            &::placeholder {
                color: #64748b;
            }
        }

        .btn {
            margin-top: 14px !important;
            width: 100%;
            height: 40px;
            border-radius: 10px !important;
            border: none !important;
            font-size: 14px;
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
            padding: 12px 0 0;
            text-align: center;
            font-size: 12px;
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