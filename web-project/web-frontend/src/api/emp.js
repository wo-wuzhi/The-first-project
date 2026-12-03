import request from "@/utils/request";

export const getEmpsList = (searchEmp, currentPage, pageSize) => {
  return request.get("/emps",{params: {...searchEmp, page: currentPage, pageSize} });
}

export const addEmp = (emp) => request.post("/emps", emp);

export const updateEmp = (emp) => request.put("/emps", emp);

export const deleteEmp = (ids) => request.delete(`/emps`, { params: { ids }, paramsSerializer: { indexes: null}});

export const getEmpById = (id) => request.get(`/emps/${id}`);