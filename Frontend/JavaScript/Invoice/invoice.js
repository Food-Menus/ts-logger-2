import { CONFIG } from "../Shared/config.js";
import { readRecords } from "../Shared/api.js";
import { calculateInvoice } from "./invoiceCalculator.js";
import {
    escapeHTML,
    formatMoney
} from "../Shared/helpers.js";

export async function getInvoice(employeeId, startDate, endDate) {
    if (!employeeId || !startDate || !endDate) {
        throw new Error("حدد الموظف والفترة المطلوبة");
    }

    if (startDate > endDate) {
        throw new Error("تاريخ البداية يجب أن يسبق تاريخ النهاية");
    }

    const [employees, allShifts, allPayments] = await Promise.all([
        readRecords(CONFIG.TABLES.EMPLOYEES),
        readRecords(CONFIG.TABLES.SHIFTS),
        readRecords(CONFIG.TABLES.PAYMENTS)
    ]);

    const employee = employees.find(item =>
        String(item.EmployeeID) === String(employeeId)
    );

    if (!employee) {
        throw new Error("الموظف غير موجود");
    }

    const shifts = allShifts.filter(shift =>
        String(shift.EmployeeID) === String(employeeId) &&
        shift.ShiftDate >= startDate &&
        shift.ShiftDate <= endDate
    );

    const shiftIds = new Set(
        shifts.map(shift => String(shift.ShiftID))
    );

    const entitlements = await readRecords(CONFIG.TABLES.ENTITLEMENTS);

    const entitlementIds = new Set(
        entitlements
            .filter(item =>
                String(item.EmployeeID) === String(employeeId) &&
                shiftIds.has(String(item.ShiftID))
            )
            .map(item => String(item.EntitlementID))
    );

    const payments = allPayments.filter(payment =>
        String(payment.EmployeeID) === String(employeeId) &&
        entitlementIds.has(String(payment.EntitlementID))
    );

    return {
        Employee: employee,
        StartDate: startDate,
        EndDate: endDate,
        Shifts: shifts,
        Payments: payments,
        Summary: calculateInvoice(shifts, payments)
    };
}

export function renderInvoice(invoice) {
    const container = document.querySelector("#invoicePaper");
    if (!container) return;

    const employee = invoice.Employee;
    const summary = invoice.Summary;

    container.innerHTML = `
        <section dir="rtl">
            <h2>كشف حساب موظف</h2>

            <p>اسم الموظف: ${escapeHTML(employee.EmployeeName)}</p>
            <p>رقم الموظف: ${escapeHTML(employee.EmployeeID)}</p>
            <p>من ${escapeHTML(invoice.StartDate)} إلى ${escapeHTML(invoice.EndDate)}</p>

            <hr>

            <table>
                <thead>
                    <tr>
                        <th>التاريخ</th>
                        <th>اليوم</th>
                        <th>الحضور</th>
                        <th>الانصراف</th>
                        <th>قيمة الوردية</th>
                        <th>الصافي</th>
                    </tr>
                </thead>

                <tbody>
                    ${invoice.Shifts.map(shift => `
                        <tr>
                            <td>${escapeHTML(shift.ShiftDate)}</td>
                            <td>${escapeHTML(shift.DayName)}</td>
                            <td>${escapeHTML(shift.ActualCheckIn)}</td>
                            <td>${escapeHTML(shift.ActualCheckOut)}</td>
                            <td>${formatMoney(shift.ShiftValue)}</td>
                            <td>${formatMoney(shift.TotalAmount)}</td>
                        </tr>
                    `).join("")}
                </tbody>
            </table>

            <hr>

            <p>عدد الورديات: ${summary.AttendanceDays}</p>
            <p>إجمالي قيمة الورديات: ${formatMoney(summary.TotalShifts)}</p>
            <p>إجمالي الحوافز: ${formatMoney(summary.TotalIncentives)}</p>
            <p>إجمالي التأخيرات: ${formatMoney(summary.TotalLateDeduction)}</p>
            <p>إجمالي الانصراف المبكر: ${formatMoney(summary.TotalEarlyDeduction)}</p>
            <p>إجمالي السلف: ${formatMoney(summary.TotalAdvances)}</p>
            <p>إجمالي الخصومات: ${formatMoney(summary.TotalGeneralDeduction)}</p>

            <h3>صافي المستحقات: ${formatMoney(summary.NetEntitlements)}</h3>
            <h3>إجمالي المدفوع: ${formatMoney(summary.TotalPayments)}</h3>
            <h3>المتبقي: ${formatMoney(summary.RemainingAmount)}</h3>
        </section>
    `;
}

export async function loadInvoice(employeeId, startDate, endDate) {
    const invoice = await getInvoice(employeeId, startDate, endDate);
    renderInvoice(invoice);
    return invoice;
}

export function printInvoice() {
    window.print();
}

export async function exportInvoicePNG() {
    const element = document.querySelector("#invoicePaper");

    if (!element) {
        throw new Error("لم يتم العثور على كشف الحساب");
    }

    if (typeof html2canvas !== "function") {
        throw new Error("مكتبة html2canvas غير محملة");
    }

    const canvas = await html2canvas(element, {
        scale: 2,
        backgroundColor: "#ffffff"
    });

    const link = document.createElement("a");
    link.download = "employee-invoice.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
}

export function exportInvoiceExcel() {
    const element = document.querySelector("#invoicePaper");

    if (!element) {
        throw new Error("لم يتم العثور على كشف الحساب");
    }

    const table = element.querySelector("table");

    if (!table) {
        throw new Error("لا يوجد جدول لتصديره");
    }

    const workbook = XLSX.utils.table_to_book(table, {
        sheet: "Invoice"
    });

    XLSX.writeFile(workbook, "employee-invoice.xlsx");
}