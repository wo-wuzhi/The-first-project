<script setup>
import { ref,onMounted,onBeforeUnmount } from 'vue';
import { ElMessage } from 'element-plus';
import { getEmpGenderData, getEmpJobData } from '@/api/report';
import * as echarts from 'echarts/core';
import { TooltipComponent, GridComponent, LegendComponent } from 'echarts/components';
import { BarChart,PieChart } from 'echarts/charts';
import { LabelLayout } from 'echarts/features';
import { CanvasRenderer } from 'echarts/renderers';

echarts.use([TooltipComponent, GridComponent, BarChart, CanvasRenderer,LegendComponent,PieChart,LabelLayout]);

const jobChartRef = ref(null)
const genderChartRef = ref(null)
let jChart = null
let gChart = null

const jobChart = (jobList, dataList) => {
  jChart = echarts.init(jobChartRef.value)
  jChart.setOption({
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: { type: 'category', data: jobList, axisTick: { alignWithLabel: true } },
    yAxis: { type: 'value' },
    series: [{ name: '人数', type: 'bar', barWidth: '60%', data: dataList }]
  })
}

const genderChart = (pieData) =>{
  gChart = echarts.init(genderChartRef.value)
  gChart.setOption({
    tooltip: {trigger: 'item'},
    legend: {top: '5%',left: 'center'},
    series: [
      {
        name: '员工性别对应人数',
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: {
          show: false,
          position: 'center'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 40,
            fontWeight: 'bold'
          }
        },
        labelLine: {
          show: false
        },
        data: pieData
      }
    ]
  })
}

const handleResize = () =>{ jChart?.resize(); gChart?.resize()}

onMounted(async () => {
  try{
    const [jobRes,genderRes] = await Promise.all([getEmpJobData(),getEmpGenderData()])
    if (jobRes.code === 1) jobChart(jobRes.data.jobList, jobRes.data.dataList)
    else ElMessage.error(jobRes.msg)
    
    if(genderRes.code === 1){
      const pieData = genderRes.data.map(item=> ({ name: item.gender, value: item.num }))
      genderChart(pieData)
    }else ElMessage.error(genderRes.msg)

    window.addEventListener('resize', handleResize)
  }catch{
    ElMessage.error('统计数据加载失败，请稍后重试')
  }
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
  jChart?.dispose()
  jChart = null
  gChart?.dispose()
  gChart = null
})
</script>

<template>
    <h1>员工信息统计</h1>
    <div class="charts">
      <div ref="jobChartRef" class="chart"></div>
      <div ref="genderChartRef" class="chart"></div>
    </div>
    
</template>

<style scoped>
h1 {
  border-left: 5px solid #409EFF;
  padding-left: 10px;
}
.charts {
  display: flex;
  gap: 16px;
  height: 70vh;
}
.chart {
  flex: 1;
  min-width: 0;
}
</style>
