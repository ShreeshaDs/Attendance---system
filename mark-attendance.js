// Mark Attendance functionality
class MarkAttendanceManager {
    constructor() {
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadAttendanceStudents();
    }

    setupEventListeners() {
        // Attendance Search
        const attendanceSearch = document.getElementById('attendanceSearch');
        if (attendanceSearch) {
            attendanceSearch.addEventListener('input', () => this.searchAttendanceStudents());
        }

        // Attendance Date Change
        const attendanceDate = document.getElementById('attendanceDate');
        if (attendanceDate) {
            attendanceDate.addEventListener('change', () => this.loadAttendanceStudents());
        }
    }

    loadAttendanceStudents() {
        const students = db.getStudents();
        const tbody = document.getElementById('attendanceTableBody');
        const date = document.getElementById('attendanceDate').value;
        
        if (!tbody) return;

        if (students.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="no-data">No students found</td></tr>';
            return;
        }

        tbody.innerHTML = students.map(student => {
            const existingAttendance = db.getAttendanceByDate(date).find(a => a.studentId === student.id);
            return `
                <tr>
                    <td>
                        <input type="checkbox" class="student-checkbox" value="${student.id}">
                    </td>
                    <td>
                        ${student.photo ? 
                            `<img src="${student.photo}" alt="${student.name}" class="student-photo">` : 
                            '<span class="no-photo">No Photo</span>'
                        }
                    </td>
                    <td>${student.name}</td>
                    <td>${student.rollNumber}</td>
                    <td>${student.class}</td>
                    <td>
                        <div class="radio-group">
                            <label class="radio-label">
                                <input type="radio" name="attendance_${student.id}" value="present" 
                                    ${existingAttendance?.status === 'present' ? 'checked' : ''}>
                                Present
                            </label>
                            <label class="radio-label">
                                <input type="radio" name="attendance_${student.id}" value="absent" 
                                    ${existingAttendance?.status === 'absent' ? 'checked' : ''}>
                                Absent
                            </label>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');
    }

    searchAttendanceStudents() {
        const searchTerm = document.getElementById('attendanceSearch').value.toLowerCase();
        const students = db.getStudents();
        const tbody = document.getElementById('attendanceTableBody');
        const date = document.getElementById('attendanceDate').value;
        
        if (!tbody) return;

        const filteredStudents = students.filter(student => 
            student.name.toLowerCase().includes(searchTerm) ||
            student.rollNumber.toLowerCase().includes(searchTerm) ||
            student.class.toLowerCase().includes(searchTerm)
        );

        if (filteredStudents.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="no-data">No students found</td></tr>';
            return;
        }

        tbody.innerHTML = filteredStudents.map(student => {
            const existingAttendance = db.getAttendanceByDate(date).find(a => a.studentId === student.id);
            return `
                <tr>
                    <td>
                        <input type="checkbox" class="student-checkbox" value="${student.id}">
                    </td>
                    <td>
                        ${student.photo ? 
                            `<img src="${student.photo}" alt="${student.name}" class="student-photo">` : 
                            '<span class="no-photo">No Photo</span>'
                        }
                    </td>
                    <td>${student.name}</td>
                    <td>${student.rollNumber}</td>
                    <td>${student.class}</td>
                    <td>
                        <div class="radio-group">
                            <label class="radio-label">
                                <input type="radio" name="attendance_${student.id}" value="present" 
                                    ${existingAttendance?.status === 'present' ? 'checked' : ''}>
                                Present
                            </label>
                            <label class="radio-label">
                                <input type="radio" name="attendance_${student.id}" value="absent" 
                                    ${existingAttendance?.status === 'absent' ? 'checked' : ''}>
                                Absent
                            </label>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');
    }

    saveAttendance() {
        const date = document.getElementById('attendanceDate').value;
        const students = db.getStudents();
        const messageDiv = document.getElementById('attendanceMessage');

        let attendanceCount = 0;

        students.forEach(student => {
            const radioPresent = document.querySelector(`input[name="attendance_${student.id}"][value="present"]`);
            const radioAbsent = document.querySelector(`input[name="attendance_${student.id}"][value="absent"]`);
            
            let status = null;
            if (radioPresent && radioPresent.checked) {
                status = 'present';
                attendanceCount++;
            } else if (radioAbsent && radioAbsent.checked) {
                status = 'absent';
                attendanceCount++;
            }

            if (status) {
                db.updateAttendance(student.id, date, status);
            }
        });

        CommonUI.showMessage(messageDiv, `Attendance saved for ${attendanceCount} students!`, 'success');
        
        // Refresh dashboard stats
        if (dashboardManager) {
            dashboardManager.loadDashboard();
        }
    }

    // Bulk attendance actions
    markAllPresent() {
        const checkboxes = document.querySelectorAll('.student-checkbox');
        checkboxes.forEach(checkbox => {
            checkbox.checked = true;
            const studentId = checkbox.value;
            const radioPresent = document.querySelector(`input[name="attendance_${studentId}"][value="present"]`);
            if (radioPresent) radioPresent.checked = true;
        });
    }

    markAllAbsent() {
        const checkboxes = document.querySelectorAll('.student-checkbox');
        checkboxes.forEach(checkbox => {
            checkbox.checked = true;
            const studentId = checkbox.value;
            const radioAbsent = document.querySelector(`input[name="attendance_${studentId}"][value="absent"]`);
            if (radioAbsent) radioAbsent.checked = true;
        });
    }

    clearAllAttendance() {
        const checkboxes = document.querySelectorAll('.student-checkbox');
        checkboxes.forEach(checkbox => {
            checkbox.checked = false;
            const studentId = checkbox.value;
            const radios = document.querySelectorAll(`input[name="attendance_${studentId}"]`);
            radios.forEach(radio => radio.checked = false);
        });
    }

    toggleSelectAll() {
        const selectAll = document.getElementById('selectAll');
        const checkboxes = document.querySelectorAll('.student-checkbox');
        checkboxes.forEach(checkbox => {
            checkbox.checked = selectAll.checked;
        });
    }
}

// Global functions for onclick handlers
function markAllPresent() {
    if (markAttendanceManager) {
        markAttendanceManager.markAllPresent();
    }
}

function markAllAbsent() {
    if (markAttendanceManager) {
        markAttendanceManager.markAllAbsent();
    }
}

function clearAllAttendance() {
    if (markAttendanceManager) {
        markAttendanceManager.clearAllAttendance();
    }
}

function toggleSelectAll() {
    if (markAttendanceManager) {
        markAttendanceManager.toggleSelectAll();
    }
}

function saveAttendance() {
    if (markAttendanceManager) {
        markAttendanceManager.saveAttendance();
    }
}

// Initialize mark attendance manager
let markAttendanceManager;
document.addEventListener('DOMContentLoaded', () => {
    markAttendanceManager = new MarkAttendanceManager();
});
