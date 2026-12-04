import { api } from "./api.js";
import { escapeHTML } from "./helpers.js";

export async function setupEmployeeSearch(
  input,
  results,
  onSelect
) {
  const inputElement =
    typeof input === "string"
      ? document.getElementById(input)
      : input;

  const resultsElement =
    typeof results === "string"
      ? document.getElementById(results)
      : results;

  if (!inputElement || !resultsElement) return;

  const employees = await api.read("EMPLOYEES");

  function render() {
    const query = inputElement.value
      .trim()
      .toLowerCase();

    const matches = employees.filter(employee =>
      String(employee.EmployeeID)
        .toLowerCase()
        .includes(query) ||
      String(employee.EmployeeName || "")
        .toLowerCase()
        .includes(query)
    ).slice(0, 10);

    resultsElement.innerHTML = matches.map(employee => `
      <button
        type="button"
        class="employee-search-result"
        data-id="${escapeHTML(employee.EmployeeID)}"
      >
        ${escapeHTML(employee.EmployeeName)}
        (${escapeHTML(employee.EmployeeID)})
      </button>
    `).join("");

    resultsElement
      .querySelectorAll("[data-id]")
      .forEach(button => {
        button.addEventListener("click", () => {
          const employee = employees.find(item =>
            String(item.EmployeeID) === button.dataset.id
          );

          inputElement.value = employee.EmployeeID;
          resultsElement.innerHTML = "";

          if (onSelect) onSelect(employee);
        });
      });
  }

  inputElement.addEventListener("input", render);

  render();

  return employees;
}
