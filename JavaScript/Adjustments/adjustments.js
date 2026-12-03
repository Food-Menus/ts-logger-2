import { api } from "../Shared/api.js";

const SHEET = "ADJUSTMENTS";

export const adjustments = {
  getAll: () => api.read(SHEET),

  add: data => api.create(SHEET, data),

  update: (id, data) => api.update(SHEET, id, data),

  delete: id => api.delete(SHEET, id)
};