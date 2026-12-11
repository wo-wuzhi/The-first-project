import request from "@/utils/request";

export const getEmpJobData = () => request.get('/report/empJobData')

export const getEmpGenderData = () => request.get('/report/empGenderData')

export const getStudentDegreeData = () => request.get('/report/studentDegreeData')

export const getStudentCountData = () => request.get('/report/studentCountData')
