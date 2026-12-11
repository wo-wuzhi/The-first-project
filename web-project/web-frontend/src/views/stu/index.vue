<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getStudentList,
  getStudentById,
  addStudent,
  updateStudent,
  deleteStudents,
  addViolation,
} from '@/api/student'
import { getClazzAll } from '@/api/clazz'

const degreeOptions = [
  { value: 1, label: '初中' },
  { value: 2, label: '高中' },
  { value: 3, label: '大专' },
  { value: 4, label: '本科' },
  { value: 5, label: '硕士' },
  { value: 6, label: '博士' },
]
const degreeText = (v) => degreeOptions.find((i) => i.value === v)?.label || '—'
// 注意：学员的性别是 1 男 / 2 女（和员工表的 1/0 不一样）
const genderText = (v) => (v === 1 ? '男' : v === 2 ? '女' : '—')

const searchForm = ref({ name: '', degree: null, clazzId: null })
const studentList = ref([])
const clazzOptions = ref([])
const total = ref(0)
const currentPage = ref(1)
const pageSize = ref(10)
const selectedIds = ref([])

const dialogVisible = ref(false)
const dialogTitle = ref('新增学员')
const formRef = ref(null)
const form = ref(emptyForm())
const rules = {
  name: [{ required: true, message: '请输入学员姓名', trigger: 'blur' }],
  no: [{ required: true, message: '请输入学号', trigger: 'blur' }],
  gender: [{ required: true, message: '请选择性别', trigger: 'change' }],
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' },
  ],
  idCard: [
    {
      validator: (rule, value, cb) =>
        !value || /^\d{17}[\dXx]$/.test(value) ? cb() : cb(new Error('请输入正确的18位身份证号')),
      trigger: 'blur',
    },
  ],
  degree: [{ required: true, message: '请选择最高学历', trigger: 'change' }],
  clazzId: [{ required: true, message: '请选择所属班级', trigger: 'change' }],
}

function emptyForm() {
  return {
    id: null,
    name: '',
    no: '',
    gender: 1,
    phone: '',
    idCard: '',
    isCollege: 0,
    address: '',
    degree: null,
    graduationDate: '',
    clazzId: null,
  }
}

const search = async () => {
  try {
    const res = await getStudentList({
      page: currentPage.value,
      pageSize: pageSize.value,
      name: searchForm.value.name,
      degree: searchForm.value.degree,
      clazzId: searchForm.value.clazzId,
    })
    if (res.code === 1) {
      studentList.value = res.data.rows
      total.value = res.data.total
    } else {
      ElMessage.error(res.msg)
    }
  } catch {
    ElMessage.error('学员列表加载失败，请稍后重试')
  }
}

const onClear = () => {
  searchForm.value = { name: '', degree: null, clazzId: null }
  currentPage.value = 1
  search()
}

const loadClazzOptions = async () => {
  try {
    const res = await getClazzAll()
    if (res.code === 1) clazzOptions.value = res.data || []
  } catch {
    ElMessage.error('班级列表加载失败')
  }
}

const openAdd = () => {
  dialogTitle.value = '新增学员'
  form.value = emptyForm()
  dialogVisible.value = true
  formRef.value?.clearValidate()
}

const openEdit = async (id) => {
  const res = await getStudentById(id)
  if (res.code !== 1) return ElMessage.error(res.msg)
  dialogTitle.value = '编辑学员'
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
    const res = form.value.id ? await updateStudent(form.value) : await addStudent(form.value)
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

const handleSelectionChange = (rows) => {
  selectedIds.value = rows.map((r) => r.id)
}

const doDelete = async (ids, tip) => {
  const ok = await ElMessageBox.confirm(tip, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).catch((a) => a)
  if(ok!=='confirm'){
    if(ok==='cancel') ElMessage.info('已取消删除')
    return
  }
  try {
    const res = await deleteStudents(ids)
    if (res.code === 1) {
      ElMessage.success('删除成功')
      if (studentList.value.length === ids.length && currentPage.value > 1) currentPage.value--
      selectedIds.value = []
      search()
    } else {
      ElMessage.error(res.msg)
    }
  } catch {
    ElMessage.error('删除失败，请稍后重试')
  }
}

const removeBatch = () => {
  if (!selectedIds.value.length) return ElMessage.warning('请先勾选要删除的学员')
  doDelete(selectedIds.value, `确定删除选中的 ${selectedIds.value.length} 名学员吗？`)
}

const removeOne = (row) => doDelete([row.id], `确定删除学员「${row.name}」吗？`)

const violationVisible = ref(false)
const violationTarget = ref(null)
const violationScore = ref(10)

const openViolation = (row) => {
  violationTarget.value = row
  violationScore.value = 10
  violationVisible.value = true
}

const submitViolation = async () => {
  if (!violationTarget.value) return
  if (!violationScore.value || violationScore.value <= 0) {
    return ElMessage.warning('扣分应为正数')
  }
  try {
    const res = await addViolation(violationTarget.value.id, violationScore.value)
    if (res.code === 1) {
      ElMessage.success('违纪处理成功')
      violationVisible.value = false
      search()
    } else {
      ElMessage.error(res.msg)
    }
  } catch {
    ElMessage.error('违纪处理失败，请稍后重试')
  }
}

const handleSizeChange = () => {
  currentPage.value = 1
  search()
}
const handleCurrentChange = () => search()

onMounted(() => {
  loadClazzOptions()
  search()
})
</script>

<template>
  <h1>学员管理</h1>

  <div class="container">
    <el-form :inline="true" :model="searchForm" class="form-inline">
      <el-form-item label="姓名">
        <el-input v-model="searchForm.name" placeholder="请输入姓名" clearable />
      </el-form-item>
      <el-form-item label="最高学历">
        <el-select v-model="searchForm.degree" placeholder="请选择" clearable>
          <el-option v-for="d in degreeOptions" :key="d.value" :label="d.label" :value="d.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="所属班级">
        <el-select v-model="searchForm.clazzId" placeholder="请选择" clearable filterable>
          <el-option v-for="c in clazzOptions" :key="c.id" :label="c.name" :value="c.id" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="search">查询</el-button>
        <el-button @click="onClear">清空</el-button>
      </el-form-item>
    </el-form>
  </div>

  <div class="container">
    <el-button type="primary" @click="openAdd">+ 新增学员</el-button>
    <el-button type="danger" :disabled="selectedIds.length === 0" @click="removeBatch">
      - 批量删除
    </el-button>
  </div>

  <div class="container">
    <el-table :data="studentList" border stripe style="width: 100%" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column prop="name" label="姓名" width="100" align="center" />
      <el-table-column prop="no" label="学号" width="130" align="center" />
      <el-table-column label="性别" width="80" align="center">
        <template #default="{ row }">{{ genderText(row.gender) }}</template>
      </el-table-column>
      <el-table-column prop="phone" label="手机号" width="130" align="center" />
      <el-table-column label="最高学历" width="100" align="center">
        <template #default="{ row }">{{ degreeText(row.degree) }}</template>
      </el-table-column>
      <el-table-column prop="clazzName" label="所属班级" min-width="150" align="center" />
      <el-table-column prop="violationCount" label="违纪次数" width="90" align="center" />
      <el-table-column prop="violationScore" label="违纪扣分" width="90" align="center" />
      <el-table-column label="操作" width="220" align="center">
        <template #default="{ row }">
          <el-button type="primary" size="small" @click="openEdit(row.id)">编辑</el-button>
          <el-button type="warning" size="small" @click="openViolation(row)">违纪</el-button>
          <el-button type="danger" size="small" @click="removeOne(row)">删除</el-button>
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

  <el-dialog v-model="dialogVisible" width="760px">
    <template #title>
      <h2 class="dialogTitle">{{ dialogTitle }}</h2>
    </template>
    <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
      <el-row :gutter="16">
        <el-col :span="12">
          <el-form-item label="姓名" prop="name">
            <el-input v-model="form.name" placeholder="请输入姓名" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="学号" prop="no">
            <el-input v-model="form.no" placeholder="请输入学号" />
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="16">
        <el-col :span="12">
          <el-form-item label="性别" prop="gender">
            <el-radio-group v-model="form.gender">
              <el-radio :value="1">男</el-radio>
              <el-radio :value="2">女</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="手机号" prop="phone">
            <el-input v-model="form.phone" placeholder="请输入手机号" />
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="16">
        <el-col :span="12">
          <el-form-item label="身份证号" prop="idCard">
            <el-input v-model="form.idCard" placeholder="可不填" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="是否院校" prop="isCollege">
            <el-radio-group v-model="form.isCollege">
              <el-radio :value="1">是</el-radio>
              <el-radio :value="0">否</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="16">
        <el-col :span="12">
          <el-form-item label="最高学历" prop="degree">
            <el-select v-model="form.degree" placeholder="请选择" style="width: 100%">
              <el-option v-for="d in degreeOptions" :key="d.value" :label="d.label" :value="d.value" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="毕业时间" prop="graduationDate">
            <el-date-picker
              v-model="form.graduationDate"
              type="date"
              value-format="YYYY-MM-DD"
              placeholder="选择日期"
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="16">
        <el-col :span="12">
          <el-form-item label="所属班级" prop="clazzId">
            <el-select v-model="form.clazzId" placeholder="请选择" filterable style="width: 100%">
              <el-option v-for="c in clazzOptions" :key="c.id" :label="c.name" :value="c.id" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="联系地址" prop="address">
            <el-input v-model="form.address" placeholder="请输入联系地址" />
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>

    <template #footer>
      <el-button @click="dialogVisible = false">取消</el-button>
      <el-button type="primary" @click="submit">确定</el-button>
    </template>
  </el-dialog>

  <el-dialog v-model="violationVisible" title="违纪处理" width="420px">
    <el-form label-width="90px">
      <el-form-item label="学员">
        <span>{{ violationTarget?.name }}</span>
      </el-form-item>
      <el-form-item label="扣分">
        <el-input-number v-model="violationScore" :min="1" :max="100" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="violationVisible = false">取消</el-button>
      <el-button type="primary" @click="submitViolation">确定</el-button>
    </template>
  </el-dialog>
</template>

<style scoped>
h1 {
  border-left: 5px solid #409eff;
  padding-left: 10px;
}
.form-inline .el-input {
  --el-input-width: 180px;
}
.form-inline .el-select {
  --el-select-width: 180px;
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
