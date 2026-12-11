<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { ElMessage } from 'element-plus'
import { getStudentDegreeData, getStudentCountData } from '@/api/report'
import * as echarts from 'echarts/core'
import { TooltipComponent, GridComponent, LegendComponent } from 'echarts/components'
import { BarChart, PieChart } from 'echarts/charts'
import { LabelLayout } from 'echarts/features'
import { CanvasRenderer } from 'echarts/renderers'

echarts.use([
  TooltipComponent,
  GridComponent,
  LegendComponent,
  BarChart,
  PieChart,
  LabelLayout,
  CanvasRenderer,
])

const degreeChartRef = ref(null)
const clazzChartRef = ref(null)
let dChart = null
let cChart = null

const renderDegree = (list) => {
  dChart = echarts.init(degreeChartRef.value)
  dChart.setOption({
    tooltip: { trigger: 'item' },
    legend: { top: '5%', left: 'center' },
    series: [
      {
        name: '学员学历分布',
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: { borderRadius: 10, borderColor: '#fff', borderWidth: 2 },
        label: { show: false, position: 'center' },
        emphasis: { label: { show: true, fontSize: 32, fontWeight: 'bold' } },
        labelLine: { show: false },
        data: list.map((item) => ({ name: item.degree, value: item.num })),
      },
    ],
  })
}

const renderClazz = (clazzList, dataList) => {
  cChart = echarts.init(clazzChartRef.value)
  cChart.setOption({
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { left: '3%', right: '4%', bottom: '3%', top: '15%', containLabel: true },
    xAxis: { type: 'category', data: clazzList },
    yAxis: { type: 'value', minInterval: 1 },
    series: [{ name: '班级人数', type: 'bar', barWidth: '50%', data: dataList }],
  })
}

const handleResize = () => {
  dChart?.resize()
  cChart?.resize()
}

onMounted(async () => {
  try {
    const [degreeRes, clazzRes] = await Promise.all([getStudentDegreeData(), getStudentCountData()])
    if (!degreeChartRef.value || !clazzChartRef.value) return

    if (degreeRes.code === 1) renderDegree(degreeRes.data || [])
    else ElMessage.error(degreeRes.msg)

    if (clazzRes.code === 1) {
      renderClazz(clazzRes.data.clazzList || [], clazzRes.data.dataList || [])
    } else {
      ElMessage.error(clazzRes.msg)
    }

    window.addEventListener('resize', handleResize)
  } catch {
    ElMessage.error('统计数据加载失败，请稍后重试')
  }
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
  dChart?.dispose()
  dChart = null
  cChart?.dispose()
  cChart = null
})
</script>

<template>
  <h1>学员信息统计</h1>
  <div class="charts">
    <div ref="degreeChartRef" class="chart"></div>
    <div ref="clazzChartRef" class="chart"></div>
  </div>
</template>

<style scoped>
h1 {
  border-left: 5px solid #409eff;
  padding-left: 10px;
}
.charts {
  display: flex;
  gap: 16px;
  height: 70vh;
}
.chart {
  flex: 1;
  min-width: 0;       /* 关键：允许 flex 子项收缩，否则 ECharts 的固定像素容器会撑住它 */
}
</style>
