<script setup>
import { login } from '@/api/login'
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'

const form = ref({username:'',password:''})
const router = useRouter()
const rules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { message: '用户名长度为2-10个字符', min: 2, max: 10, trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' }
  ]
}
const loginForm = ref(null)

const handleLogin = async () => {
  if(!loginForm.value) return
  loginForm.value.validate(async (valid) => {
    if (valid) {
        try {
            const response = await login(form.value)
            if (response.code === 1) {
                ElMessage.success('登录成功')
                localStorage.setItem('loginUser',JSON.stringify(response.data))
                router.replace('/index')
            } else {
                ElMessage.error(response.msg || '登录失败')
            }
        } catch (error) {
            ElMessage.error('请求失败，请稍后再试')
        }
    } else {
        ElMessage.error('请正确填写信息')
    }
  })
}
</script>

<template>
    <div class="login-container">
        <el-card class="login-card">
            <h2 class="login-title">登录</h2>
            <el-form :model="form" :rules="rules" ref="loginForm" @submit.prevent>
                <el-form-item label="用户名" prop="username" label-width="80px">
                    <el-input v-model="form.username" placeholder="请输入用户名"></el-input>
                </el-form-item>
                <el-form-item label="密码" prop="password" label-width="80px">
                    <el-input v-model="form.password" type="password" placeholder="请输入密码"></el-input>
                </el-form-item>
                <el-form-item >
                    <div class="button">
                        <el-button type="primary" native-type="submit" @click="handleLogin">登录</el-button>
                        <el-button @click="handleReset">重置</el-button>
                    </div>
                </el-form-item>
            </el-form>
        </el-card>
    </div>
</template>

<style scoped>
.login-container {
    height: 100vh;
    display: flex;
    justify-content: center;
    align-items: center;
    background: linear-gradient(to right, #545c64, #363738);
}
.login-card { width: 50vh; }
.login-title { text-align: center; margin-bottom: 20px; }
.button {
    width: 100%;
    display: flex;
    justify-content: center;
    gap:20%
}
</style>
