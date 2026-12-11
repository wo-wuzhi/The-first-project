<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { getLogPage } from '@/api/log'

const logList = ref([])
const total = ref(0)
const currentPage = ref(1)
const pageSize = ref(10)
const loading = ref(false)

const fmtTime = (t) => (t ? String(t).replace('T', ' ') : '—')

const shortText = (t) => {
  if (!t) return '—'
  return t.length > 60 ? t.slice(0, 60) + '…' : t
}

const search = async () => {
  loading.value = true
  try {
    const res = await getLogPage({ page: currentPage.value, pageSize: pageSize.value })
    if (res.code === 1) {
      logList.value = res.data.rows
      total.value = res.data.total
    } else {
      ElMessage.error(res.msg)
    }
  } catch {
    ElMessage.error('日志加载失败，请稍后重试')
  } finally {
    loading.value = false
  }
}

const handleSizeChange = () => {
  currentPage.value = 1
  search()
}
const handleCurrentChange = () => search()

onMounted(search)
</script>

<template>
  <h1>日志信息统计</h1>

  <div class="container">
    <el-button type="primary" @click="search">刷新</el-button>
  </div>

  <div class="container">
    <el-table :data="logList" v-loading="loading" border stripe style="width: 100%">
      <el-table-column prop="id" label="ID" width="70" align="center" />
      <el-table-column label="操作时间" width="180" align="center">
        <template #default="{ row }">{{ fmtTime(row.operateTime) }}</template>
      </el-table-column>
      <el-table-column prop="operateEmpName" label="操作人" width="120" align="center" />
      <el-table-column prop="className" label="类名" min-width="220" align="center" show-overflow-tooltip />
      <el-table-column prop="methodName" label="方法名" width="150" align="center" />
      <el-table-column label="请求参数" min-width="220" align="center" show-overflow-tooltip>
        <template #default="{ row }">{{ shortText(row.methodParams) }}</template>
      </el-table-column>
      <el-table-column label="返回值" min-width="160" align="center" show-overflow-tooltip>
        <template #default="{ row }">{{ shortText(row.returnValue) }}</template>
      </el-table-column>
      <el-table-column label="耗时(ms)" width="100" align="center">
        <template #default="{ row }">{{ row.costTime ?? '—' }}</template>
      </el-table-column>
    </el-table>
  </div>

  <div class="page-container">
    <el-pagination
      v-model:current-page="currentPage"
      v-model:page-size="pageSize"
      :page-sizes="[10, 20, 30, 50]"
      background
      layout="total, sizes, prev, pager, next, jumper"
      :total="total"
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
    />
  </div>
</template>

<style scoped>
h1 {
  border-left: 5px solid #409eff;
  padding-left: 10px;
}
.container {
  margin: 2vh 5vh 2vh 5vh;
}
.page-container {
  display: flex;
  justify-content: flex-end;
  margin-right: 5vh;
}
</style>
