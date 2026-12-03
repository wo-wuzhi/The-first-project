<script setup>
import { ref,watch,onMounted,computed } from 'vue'
import { getEmpsList, addEmp, updateEmp, deleteEmp, getEmpById} from '@/api/emp'
import { ElMessage,ElMessageBox } from 'element-plus'
import { getDeptList } from '@/api/dept'

const searchEmp = ref({name: '', gender: '', date: [], begin: '', end: ''})
const empList = ref([])
const deptList = ref([])
const total = ref(0)
const currentPage = ref(1)
const pageSize = ref(10)
const background = ref(true)
const selectedEmpIds = ref([])
const empInformation = ref({username:'',name:'',gender:'',image:'',job:'',deptName:'',
                        phone:'',salary:null,entryDate:'',deptId:'',exprList:[]})
const empDialogVisible = ref(false)
const empDialogTitle = ref('')
const empFormRef = ref(null)
const token = computed(() => JSON.parse(localStorage.getItem('loginUser') || 'null')?.token || '')
const rules = {
    username: [
        { required: true, message: '用户名称不能为空', trigger: 'blur' },
        { min: 2, max: 10, message: '用户名称长度在2到10个字符之间', trigger: 'blur' }
    ],
    name: [
        { required: true, message: '姓名不能为空', trigger: 'blur' },
        { min: 2, max: 10, message: '姓名长度在2到10个字符之间', trigger: 'blur' }
    ],
    gender: [
        { required: true, message: '请选择性别', trigger: 'blur' },
    ],
    phone: [
        { required: true, message: '电话号码不能为空', trigger: 'blur' },
        { pattern:/^1[3-9]\d{9}$/, message: '请填写正确的电话号码', trigger: 'blur' }
    ],
    salary: [
    {
        validator: (rule, value, callback) => {
        if (value === null || value === undefined) {
            callback(new Error('薪资不能为空'))
        } else if (value <= 0) {
            callback(new Error('薪资必须大于 0'))
        } else {
            callback()
        }
        },
        trigger: 'blur',
    },
    ],
    deptId: [
        { required: true, message: '部门不能为空', trigger: 'blur' },
    ],
    job: [
        { required: true, message: '职位不能为空', trigger: 'blur' },
    ],
    entryDate: [
        { required: true, message: '入职日期不能为空', trigger: 'blur' },
    ]
}

watch(() => searchEmp.value.date, (newVal) => {
    if (newVal&&newVal.length === 2) {
        searchEmp.value.begin = newVal[0]
        searchEmp.value.end = newVal[1]
    } else {
        searchEmp.value.begin = ''
        searchEmp.value.end = ''
    }
})

watch(()=> empInformation.value.exprList, (newVal,oldVal) =>{
    if(empInformation.value.exprList&&empInformation.value.exprList.length>0){
        empInformation.value.exprList.forEach((expr)=>{
            expr.begin=expr.daterange[0]
            expr.end=expr.daterange[1]
        })
    }
},{deep:true})

const search = async () => {
    const response = await getEmpsList(searchEmp.value, currentPage.value, pageSize.value)
    if (response.code) {
        empList.value = response.data.rows
        total.value = response.data.total
    }else {
        ElMessage.error(response.msg)
    }
}

const onClear = () => {
    searchEmp.value = {name: '', gender: '', date: [], begin: '', end: ''}
    search()
}

const openAddEmpDialog = async () => {
    empDialogVisible.value = true
    empDialogTitle.value = "新增员工"
    empInformation.value = 
        {username:'',name:'',gender:'',image:'',job:'',deptName:'',
        phone:'',salary:null,entryDate:'',deptId:'',exprList:[]}
    empFormRef.value?.clearValidate()
}

const loadDeptList = async () => {
    try{
        const res = await getDeptList()
        if(res.code) deptList.value=res.data
    }catch(e){
        ElMessage.error("获取部门列表数据失败")
    }
}

const openEditEmpDialog = async (id) => {
    const result = await getEmpById(id)
    if (result.code) {
        empDialogVisible.value = true
        empDialogTitle.value = "修改员工信息"
        empInformation.value = result.data
    } else {
        ElMessage.error(result.msg)
    }
}

const openDeleteEmpElMsgBox = async (ids,tips) => {
    const action = await ElMessageBox.confirm(
        tips,
        '提示',
        {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning',
        }
    ).catch((a)=>a)
    if(action!=='confirm'){
        if(action==='cancel') ElMessage.info('已取消删除')
        return
    }
    try {
        const result = await deleteEmp(ids)
        if (result.code) {
            ElMessage.success('删除成功')
            if(Array.isArray(ids)&&ids.length==empList.value.length&&currentPage.value>1) currentPage.value--;
            search()
        } else {
            ElMessage.error(result.msg)
        }
    }catch(e) {
        ElMessage.error('删除失败，请稍后重试')
    }
}

const deleteOne = (emp) =>{
    openDeleteEmpElMsgBox([emp.id],`此操作将永久删除「${emp.name}」, 是否继续?`)
}

const deleteBatch = () =>{
    if(!selectedEmpIds.value.length)  return ElMessage.warning('请先勾选要删除的员工')
    openDeleteEmpElMsgBox(selectedEmpIds.value, `此操作将永久删除选中的 ${selectedEmpIds.value.length} 名员工, 是否继续?`)
}

const onSubmit = async () =>{

    if(!empFormRef.value) return
    empFormRef.value.validate(async (valid) => {
        if (!valid) return

        try {
            const payload = { ...empInformation.value }
            const result = payload.id
            ? await updateEmp(payload) 
            : await addEmp(payload)

            if (result.code === 1) {
            empDialogVisible.value = false
            ElMessage.success(empDialogTitle.value + '成功')
            search()
            } else {
            ElMessage.error(result.msg)
            }
        } catch (e) {
            ElMessage.error('保存失败，请稍后重试')
        }
    })
}

const handleAvatarSuccess = (response) => {
    if(response.code==1)empInformation.value.image = response.data
    else ElMessage.error(response.msg||"图片上传失败")
}

const beforeAvatarUpload = (rawFile) => {
  if (rawFile.type !== 'image/jpeg'&&rawFile.type !== 'image/png') {
    ElMessage.error('图片必需为JPG/PNG格式!')
    return false
  } else if (rawFile.size / 1024 / 1024 > 10) {
    ElMessage.error('图片大小不能超过10MB!')
    return false
  }
  return true
}

const handleAvatarError = (error) =>{
    if(error?.status===401) ElMessage.error("登录失效，请重新登录")
    else ElMessage.error("图片上传失败，请稍后重试")
}

const addExpr = () =>{
    empInformation.value.exprList.push({company:'',job:'',begin:'',end:'',daterange:[]})
}

const deleteExpr = (index) =>{
    empInformation.value.exprList.splice(index,1)
}

const handleSizeChange = (pageSize) => {
    console.log(`每页 ${pageSize} 条`)
    search()
}

const handleCurrentChange = (currentPage) => {
    console.log(`当前页: ${currentPage}`)
    search()
}

const handleSelectionChange = (selection) => {
    selectedEmpIds.value = selection.map(emp => emp.id)
}

onMounted(() => {
    loadDeptList()
    search()
})

</script>

<template>
    <h1>员工管理</h1>
    <div class="container">
        <el-form :inline="true" :model="searchEmp" class="form-inline">
            <el-form-item label="姓名">
            <el-input v-model="searchEmp.name" placeholder="请输入姓名" clearable />
            </el-form-item>
            <el-form-item label="性别">
            <el-select
                v-model="searchEmp.gender"
                placeholder="请选择性别"
                clearable
            >
                <el-option label="男" value="1" />
                <el-option label="女" value="0" />
            </el-select>
            </el-form-item>
            <el-form-item label="入职日期">
            <el-date-picker
                v-model="searchEmp.date"
                type="daterange"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                date-format="YYYY-MM-DD"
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
        <el-button type="primary" @click="openAddEmpDialog">+ 新增员工</el-button>
        <el-button type="danger" :disabled="selectedEmpIds.length==0" @click="deleteBatch">- 批量删除</el-button>
    </div>

    <div class="container">
        <el-table :data="empList" border stripe style="width: 100%" @selection-change="handleSelectionChange">
            <el-table-column type="selection" width="55"  align="center"/>
            <el-table-column prop="name" label="姓名" width="180" align="center"/>
            <el-table-column prop="gender" label="性别" width="180" align="center">
                <template #default="scope">
                    <span v-if="scope.row.gender === 1">男</span>
                    <span v-else>女</span>
                </template>
            </el-table-column>
            <el-table-column prop="image" label="头像" align="center" >
                <template #default="scope">
                    <el-image
                        style="width: 50px; height: 50px"
                        :src="scope.row.image"
                        fit="cover"
                    />
                </template>
            </el-table-column>
            <el-table-column prop="deptName" label="所在部门" align="center" />
            <el-table-column prop="job" label="职位" align="center" >
                <template #default="scope">
                    <span v-if="scope.row.job === 1">班主任</span>
                    <span v-else-if="scope.row.job === 2">讲师</span>
                    <span v-else-if="scope.row.job === 3">学工主管</span>
                    <span v-else-if="scope.row.job === 4">教研主管</span>
                    <span v-else-if="scope.row.job === 5">咨询师</span>
                    <span v-else>其它</span>
                </template>
            </el-table-column>
            <el-table-column prop="entryDate" label="入职日期" align="center"/>
            <el-table-column prop="updateTime" label="更新时间" align="center"/>
            <el-table-column label="操作" align="center">
            <template #default="scope" >
                <el-button type="primary" size="small" @click="openEditEmpDialog(scope.row.id)">编辑</el-button>
                <el-button type="danger" size="small" @click="deleteOne(scope.row)">删除</el-button>
            </template>
        </el-table-column>
        </el-table>
    </div>

    <div class="page-container">
        <el-pagination
            v-model:current-page="currentPage"
            v-model:page-size="pageSize"
            :page-sizes="[5, 10, 20, 30, 40, 75, 100]"
            :background="background"
            layout="total, sizes, prev, pager, next, jumper"
            :total="total"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
        />  
    </div>

    <el-dialog v-model="empDialogVisible" width="80vh">
        <template #title>
            <h2 class = "empDialogTitle">{{ empDialogTitle }}</h2>
        </template>
        <el-form ref="empFormRef" :model="empInformation" :rules="rules" label-width="80px">
            <el-row :gutter="16">
                <el-col :span="12">
                    <el-form-item label="用户名称" prop="username">
                        <el-input v-model="empInformation.username" placeholder="请输入用户昵称"/>
                    </el-form-item>
                </el-col>
                <el-col :span="12">
                    <el-form-item label="姓名" prop="name">
                        <el-input v-model="empInformation.name" placeholder="请输入姓名"/>
                    </el-form-item>
                </el-col>
            </el-row>
            
            <el-row :gutter="16">
                <el-col :span="12">
                    <el-form-item label="性别" prop="gender">
                        <el-select v-model="empInformation.gender" placeholder="请选择性别">
                            <el-option label="男" :value="1" />
                            <el-option label="女" :value="0" />
                        </el-select>
                    </el-form-item>
                </el-col>
                <el-col :span="12">
                    <el-form-item label="电话号码" prop="phone">
                        <el-input v-model="empInformation.phone" placeholder="请输入电话号码"/>
                    </el-form-item>
                </el-col>
            </el-row>

            <el-row :gutter="16">
                <el-col :span="12">
                    <el-form-item label="所在部门" prop="deptId">
                        <el-select v-model="empInformation.deptId" placeholder="请选择部门">
                            <el-option 
                                v-for="dept in deptList"
                                :key="dept.id"
                                :label="dept.name"
                                :value="dept.id"
                            />
                        </el-select>
                    </el-form-item>
                </el-col>
                <el-col :span="12">
                    <el-form-item label="职位" prop="job">
                        <el-select v-model="empInformation.job" placeholder="请选择职位">
                            <el-option label="班主任" :value="1" />
                            <el-option label="讲师" :value="2" />
                            <el-option label="学工主管" :value="3" />
                            <el-option label="教研主管" :value="4" />
                            <el-option label="咨询师" :value="5" />
                            <el-option label="其它" :value="null" />
                        </el-select>
                    </el-form-item>
                </el-col>
            </el-row>

            <el-row :gutter="16">
                <el-col :span="12">
                    <el-form-item label="入职日期" prop="entryDate">
                        <el-date-picker
                            v-model="empInformation.entryDate"
                            type="date"
                            value-format="YYYY-MM-DD"
                            placeholder="选择日期"
                        />
                    </el-form-item>
                </el-col>
                <el-col :span="12">
                   <el-form-item label="薪资" prop="salary">
                        <el-input-number v-model="empInformation.salary" placeholder="请输入薪资" :min="0" :value-on-clear="null"/>
                   </el-form-item>
                </el-col>
            </el-row>
            
            <el-form-item label="上传头像">
                <el-upload
                    class="avatar-uploader"
                    action="/api/upload"
                    :headers="{'token':token}"
                    :show-file-list="false"
                    :on-success="handleAvatarSuccess"
                    :before-upload="beforeAvatarUpload"
                    :on-error="handleAvatarError"
                >
                    <img v-if="empInformation.image" :src="empInformation.image" class="avatar" />
                    <el-icon v-else class="avatar-uploader-icon"><Plus /></el-icon>
                    
                </el-upload>
            </el-form-item>
            
            <el-row :gutter="16">
                <el-col :span="24">
                    <el-form-item label="工作经历">
                        <el-button type="success" size="small" @click="addExpr">+ 添加工作经历</el-button>
                    </el-form-item>
                </el-col>
            </el-row>

            <el-row :gutter="0" v-for="(expr,index) in empInformation.exprList">
                <el-col :span="8">
                    <el-form-item label="时间" size="small">
                        <el-date-picker v-model="expr.daterange" type="daterange" range-separator="至" start-placeholder="开始日期" end-placeholder="结束日期" value-format="YYYY-MM-DD" />
                    </el-form-item>
                </el-col>
                <el-col :span="6">
                    <el-form-item label="公司" size="small" label-width="50px">
                        <el-input v-model="expr.company" placeholder="请输入公司名称" />
                    </el-form-item>
                </el-col>
                <el-col :span="6">
                    <el-form-item label="职位" size="small" label-width="50px">
                        <el-input v-model="expr.job" placeholder="请输入职位" />
                    </el-form-item>
                </el-col>
                <el-col :span="2">
                    <el-form-item size="small" label-width="20px">
                        <el-button type="danger" @click="deleteExpr(index)">- 删除</el-button>
                    </el-form-item>
                </el-col>
            </el-row>

        </el-form>
        <template #footer>
            <div class="dialog-footer">
                <el-button @click="empDialogVisible=false">取 消</el-button>
                <el-button type="primary" @click="onSubmit">确 定</el-button>
            </div>
        </template>
    </el-dialog>
</template>

<style scoped>
h1 {
    border-left: 5px solid #409EFF;
    padding-left: 10px;
}

.form-inline .el-input {
  --el-input-width: 220px;
}
.form-inline .el-select {
  --el-select-width: 220px;
}
.container {
  margin-left: 5vh;
  margin-bottom: 2vh;
  margin-top: 2vh;
}
.page-container {
  display: flex;
  justify-content: end;
}
.avatar-uploader-icon {
  color: #8c939d;
  width: 178px;
  height: 178px;
  display: flex;
  justify-content: center;
  align-items: center;
}
.avatar-uploader{
    border:  1px dashed var(--el-border-color);
}
.avatar-uploader {
    width: 178px;
    height: 178px;
    
    display: block;
}
.avatar {
  width: 178px;
  height: 178px;
  object-fit: cover;
  display: block;
}
.empDialogTitle {
    border-left: 3px solid #409EFF;
    padding-left: 6px;
}

</style>
