export const CONFIG = {
    API_URL: "https://script.google.com/macros/s/AKfycbwev0umyOTQWkgyyzZTIMU1-GueHbWhNoKnLSAXtKb2hd0X6EG8pkx4lZoljt6XR9b2/exec",

    TIME_ZONE: "Africa/Cairo",

    TABLES: {
        EMPLOYEES: "Employees",
        RAW_ATTENDANCE: "RawAttendance",
        ATTENDANCE: "Attendance",
        SHIFTS: "Shifts",
        ADJUSTMENTS: "Adjustments",
        ENTITLEMENTS: "EmployeeEntitlements",
        PAYMENTS: "Payments"
    },

    STATUS: {
        PENDING: "PENDING",
        REVIEWED: "REVIEWED",
        APPROVED: "APPROVED"
    },

    ATTENDANCE_TYPES: {
        IN: "IN",
        OUT: "OUT",
        IGNORED: "IGNORED"
    },

    ADJUSTMENT_TYPES: {
        BONUS: "BONUS",
        DEDUCTION: "DEDUCTION",
        ADVANCE: "ADVANCE"
    },

    DEFAULTS: {
        LATE_MULTIPLIER: 2,
        EARLY_MULTIPLIER: 2
    }
};
