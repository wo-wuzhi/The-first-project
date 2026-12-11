<script setup>
import { ref, watch, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getClazzList, getClazzById, addClazz, updateClazz, deleteClazz } from '@/api/clazz'
import { getEmpsList } from '@/api/emp'

const subjectOptions = [
  { value: 1, label: 'Java' },
  { value: 2, label: '前端' },
  { value: 3, label: '大数据' },
  { value: 4, label: '测试' },
  { value: 5, label: 'Python' },
]
const subjectText = (v) => subjectOptions.find((i) => i.value === v)?.label || '—'

const statusTag = { 未开班: 'info', 已开班: 'success', 已结课: 'warning' }
const statusType = (s) => statusTag[s] || 'info'

const searchForm = ref({ name: '', date: [], begin: '', end: '' })
const clazzList = ref([])
const total = ref(0)
const currentPage = ref(1)
const pageSize = ref(10)
const masters = ref([])

const dialogVisible = ref(false)
const dialogTitle = ref('新增班级')
const formRef = ref(null)
const form = ref(emptyForm())
const rules = {
  name: [{ required: true, message: '请输入班级名称', trigger: 'blur' }],
  room: [{ required: true, message: '请输入班级教室', trigger: 'blur' }],
  masterId: [{ required: true, message: '请选择班主任', trigger: 'change' }],
  subject: [{ required: true, message: '请选择学科', trigger: 'change' }],
  beginDate: [{ required: true, message: '请选择开课时间', trigger: 'change' }],
  endDate: [{ required: true, message: '请选择结课时间', trigger: 'change' }],
}

function emptyForm() {
  return { id: null, name: '', room: '', masterId: null, subject: null, beginDate: '', endDate: '' }
}

watch(
  () => searchForm.value.date,
  (val) => {
    searchForm.value.begin = val?.[0] || ''
    searchForm.value.end = val?.[1] || ''
  }
)

const search = async () => {
  try {
    const res = await getClazzList({
      page: currentPage.value,
      pageSize: pageSize.value,
      name: searchForm.value.name,
      begin: searchForm.value.begin,
      end: searchForm.value.end,
    })
    if (res.code === 1) {
      clazzList.value = res.data.rows
      total.value = res.data.total
    } else {
      ElMessage.error(res.msg)
    }
  } catch {
    ElMessage.error('班级列表加载失败，请稍后重试')
  }
}

const onClear = () => {
  searchForm.value = { name: '', date: [], begin: '', end: '' }
  currentPage.value = 1
  search()
}

const loadMasters = async () => {
  try {
    const res = await getEmpsList({}, 1, 1000)
    if (res.code === 1) masters.value = (res.data.rows || []).filter((e) => e.job === 1)
  } catch {
    ElMessage.error('班主任列表加载失败')
  }
}

const openAdd = () => {
  dialogTitle.value = '新增班级'
  form.value = emptyForm()
  dialogVisible.value = true
  formRef.value?.clearValidate()
}

const openEdit = async (id) => {
  const res = await getClazzById(id)
  if (res.code !== 1) return ElMessage.error(res.msg)
  dialogTitle.value = '编辑班级'
  form.value = { ...emptyForm(), ...res.data }
  dialogVisible.value = true
  formRef.value?.clearValidate()
}

const submit = async () => {
  if (!formRef.value) return
  try {
    await formRef.value.validate()
  } catch {
    return
  }
  try {
    const res = form.value.id ? await updateClazz(form.value) : await addClazz(form.value)
    if (res.code === 1) {
      ElMessage.success(form.value.id ? '修改成功' : '新增成功')
      dialogVisible.value = false
      search()
    } else {
      ElMessage.error(res.msg)
    }
  } catch {
    ElMessage.error('保存失败，请稍后重试')
  }
}

const remove = async (row) => {
  const ok = await ElMessageBox.confirm(`确定删除班级「${row.name}」吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).catch((a) => a)
  if(ok!=='confirm'){
    if(ok==='cancel') ElMessage.info('已取消删除')
    return
  }
  try {
    const res = await deleteClazz(row.id)
    if (res.code === 1) {
      ElMessage.success('删除成功')
      if (clazzList.value.length === 1 && currentPage.value > 1) currentPage.value--
      search()
    } else {
      ElMessage.error(res.msg)
    }
  } catch {
    ElMessage.error('删除失败，请稍后重试')
  }
}

const handleSizeChange = () => {
  currentPage.value = 1
  search()
}
const handleCurrentChange = () => search()

onMounted(() => {
  loadMasters()
  search()
})
</script>

<template>
  <h1>班级管理</h1>

  <div class="container">
    <el-form :inline="true" :model="searchForm" class="form-inline">
      <el-form-item label="班级名称">
        <el-input v-model="searchForm.name" placeholder="请输入班级名称" clearable />
      </el-form-item>
      <el-form-item label="开课时间">
        <el-date-picker
          v-model="searchForm.date"
          type="daterange"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          value-format="YYYY-MM-DD"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="search">查询</el-button>
        <el-button @click="onClear">清空</el-button>
      </el-form-item>
    </el-form>
  </div>

  <div class="container">
    <el-button type="primary" @click="openAdd">+ 新增班级</el-button>
  </div>

  <div class="container">
    <el-table :data="clazzList" border stripe style="width: 100%">
      <el-table-column type="index" label="序号" width="70" align="center" />
      <el-table-column prop="name" label="班级名称" min-width="160" align="center" />
      <el-table-column prop="room" label="班级教室" width="120" align="center" />
      <el-table-column prop="masterName" label="班主任" width="120" align="center" />
      <el-table-column label="学科" width="110" align="center">
        <template #default="{ row }">{{ subjectText(row.subject) }}</template>
      </el-table-column>
      <el-table-column prop="beginDate" label="开课时间" width="130" align="center" />
      <el-table-column prop="endDate" label="结课时间" width="130" align="center" />
      <el-table-column label="状态" width="100" align="center">
        <template #default="{ row }">
          <el-tag :type="statusType(row.status)">{{ row.status }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="170" align="center">
        <template #default="{ row }">
          <el-button type="primary" size="small" @click="openEdit(row.id)">编辑</el-button>
          <el-button type="danger" size="small" @click="remove(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
  </div>

  <div class="page-container">
    <el-pagination
      v-model:current-page="currentPage"
      v-model:page-size="pageSize"
      :page-sizes="[5, 10, 20, 30, 50]"
      background
      layout="total, sizes, prev, pager, next, jumper"
      :total="total"
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
    />
  </div>

  <el-dialog v-model="dialogVisible" width="640px">
    <template #title>
      <h2 class="dialogTitle">{{ dialogTitle }}</h2>
    </template>
    <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
      <el-row :gutter="16">
        <el-col :span="12">
          <el-form-item label="班级名称" prop="name">
            <el-input v-model="form.name" placeholder="如:JavaEE就业163期" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="班级教室" prop="room">
            <el-input v-model="form.room" placeholder="如:212" />
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="16">
        <el-col :span="12">
          <el-form-item label="班主任" prop="masterId">
            <el-select v-model="form.masterId" placeholder="请选择班主任" style="width: 100%">
              <el-option v-for="m in masters" :key="m.id" :label="m.name" :value="m.id" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="学科" prop="subject">
            <el-select v-model="form.subject" placeholder="请选择学科" style="width: 100%">
              <el-option v-for="s in subjectOptions" :key="s.value" :label="s.label" :value="s.value" />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="16">
        <el-col :span="12">
          <el-form-item label="开课时间" prop="beginDate">
            <el-date-picker
              v-model="form.beginDate"
              type="date"
              value-format="YYYY-MM-DD"
              placeholder="选择日期"
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="结课时间" prop="endDate">
            <el-date-picker
              v-model="form.endDate"
              type="date"
              value-format="YYYY-MM-DD"
              placeholder="选择日期"
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>

    <template #footer>
      <el-button @click="dialogVisible = false">取消</el-button>
      <el-button type="primary" @click="submit">确定</el-button>
    </template>
  </el-dialog>
</template>

<style scoped>
h1 {
  border-left: 5px solid #409eff;
  padding-left: 10px;
}
.form-inline .el-input {
  --el-input-width: 200px;
}
.form-inline .el-select {
  --el-select-width: 200px;
}
.container {
  margin: 2vh 5vh 2vh 5vh;
}
.page-container {
  display: flex;
  justify-content: flex-end;
  margin-right: 5vh;
}
.dialogTitle {
  border-left: 3px solid #409EFF;
  padding-left: 6px;
}
</style>
