<script setup>
import { onMounted,ref } from 'vue';
import { ElMessage,ElMessageBox } from 'element-plus';
import router from '@/router';

const userName = JSON.parse(localStorage.getItem('loginUser'||'null')).username

const logout = () => {
  ElMessageBox.confirm(
        '此操作将退出登录, 是否继续?',
        '提示',
        {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning',
        }
    ).then( () => {
        ElMessage.success('退出成功')
        localStorage.removeItem('loginUser')
        router.replace('/login')
    }).catch(() => {
        ElMessage({
            type: 'info',
            message: '已取消操作'
        })
    })
}

onMounted(()=>{
  
})
</script>

<template>
 
  <el-container class="layout">
    <el-header class="header">
      <span class="title">智能学习辅助系统</span>
      <span class="right_tool">
          <a href="">
            <el-icon><EditPen /></el-icon> 修改密码
          </a>
          <span class="gap">|</span>
          <a href="javascript:;" @click="logout">
            <el-icon><SwitchButton /></el-icon> 退出登录  [{{userName}}]
          </a>
        </span>
    </el-header>
    
    <el-container class="aside-main">
      <el-aside width="200px">
        <el-menu 
          router
          :default-active="$route.path"
          class="aside-menu"
          background-color="#545c64"
          text-color="#fff"
          active-text-color="#ffd04b"
        >
          
          <el-menu-item index="/index">
            <el-icon><Monitor /></el-icon>首页
          </el-menu-item>

          <el-sub-menu index="/management">
            <template #title>
              <el-icon><User /></el-icon>
              <span>班级学员管理</span>
            </template>
            <el-menu-item index="/clazz">班级管理</el-menu-item>
            <el-menu-item index="/students">学生管理</el-menu-item>
          </el-sub-menu>
          
          <el-sub-menu index="/system">
            <template #title>
              <el-icon><Setting /></el-icon>
              <span>系统信息管理</span>
            </template>
            <el-menu-item index="/dept">部门管理</el-menu-item>
            <el-menu-item index="/emp">员工管理</el-menu-item>
          </el-sub-menu>

          <el-sub-menu index="/report">
            <template #title>
              <el-icon><PieChart /></el-icon>
              <span>数据统计管理</span>
            </template>
            <el-menu-item index="/empData">员工信息统计</el-menu-item>
            <el-menu-item index="/stuData">学员信息统计</el-menu-item>
            <el-menu-item index="/logs">日志信息统计</el-menu-item>
          </el-sub-menu>

        </el-menu>
      </el-aside>

      <el-main>
        <router-view />
      </el-main>

    </el-container>
  </el-container>
</template>

<style scoped>
.layout {
  height: 100vh;
}
.header {
  display: flex;
  height: 100px;
  align-items: center;
  justify-content: space-between;
  background-image: linear-gradient(to right, #545c64 0%, #363738 70%);
}
.title {
  color: white;
  font-size: 40px;
  font-weight: bolder;
}
.right_tool{
  display: flex;
  align-items: center;
  gap: 16px;
}
.right_tool a {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: #ece3e3;
  text-decoration: none;
}
.aside-menu {
  height: 100%;
  border-right: none;
  background-color: #545c64;
}
.gap {
  color:#ece3e3
}
</style>