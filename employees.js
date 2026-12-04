import { api } from "../Shared/api.js";

const SHEET = "EMPLOYEES";

export const employees = {
  getAll: () => api.read(SHEET),

  get: id => api.read(SHEET, { EmployeeID: id }),

  add: data => api.create(SHEET, data),

  update: (id, data) => api.update(SHEET, id, data),

  delete: id => api.delete(SHEET, id)
};