import { api } from "./api.js";

export async function employeeSearch(input, results, onSelect) {
  const employees = await api.read("EMPLOYEES");

  input.addEventListener("input", () => {
    const value = input.value.trim().toLowerCase();

    results.innerHTML = "";

    if (!value) return;

    employees
      .filter(employee =>
        `${employee.EmployeeID} ${employee.EmployeeName || ""}`
          .toLowerCase()
          .includes(value)
      )
      .forEach(employee => {
        const item = document.createElement("div");

        item.textContent =
          `${employee.EmployeeID} - ${employee.EmployeeName || ""}`;

        item.onclick = () => {
          input.value = employee.EmployeeName || employee.EmployeeID;
          results.innerHTML = "";
          onSelect(employee);
        };

        results.appendChild(item);
      });
  });
}