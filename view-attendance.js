// View Attendance functionality
class ViewAttendanceManager {
    constructor() {
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadAttendanceRecords();
        this.populateFilters();
    }

    setupEventListeners() {
        // Filter buttons
        const applyFiltersBtn = document.querySelector('button[onclick="applyFilters()"]');
        const clearFiltersBtn = document.querySelector('button[onclick="clearFilters()"]');
        
        if (applyFiltersBtn) {
            applyFiltersBtn.addEventListener('click', () => this.applyFilters());
        }
        
        if (clearFiltersBtn) {
            clearFiltersBtn.addEventListener('click', () => this.clearFilters());
        }
    }

    loadAttendanceRecords() {
        const attendance = db.getAttendance();
        const tbody = document.getElementById('attendanceRecordsBody');
        
        if (!tbody) return;

        if (attendance.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="no-data">No attendance records found</td></tr>';
            return;
        }

        const sortedAttendance = attendance.sort((a, b) => new Date(b.date) - new Date(a.date));

        tbody.innerHTML = sortedAttendance.map(record => {
            const student = db.getStudentById(record.studentId);
            const date = new Date(record.timestamp);
            return `
                <tr>
                    <td>${record.date}</td>
                    <td>${student ? student.name : 'Unknown'}</td>
                    <td>${student ? student.rollNumber : 'N/A'}</td>
                    <td>${student ? student.class : 'N/A'}</td>
                    <td>
                        <span class="badge ${record.status === 'present' ? 'badge-success' : 'badge-danger'}">
                            ${record.status.charAt(0).toUpperCase() + record.status.slice(1)}
                        </span>
                    </td>
                    <td>${date.toLocaleDateString()}</td>
                </tr>
            `;
        }).join('');
    }

    populateFilters() {
        this.populateStudentFilter();
        this.populateClassFilter();
    }

    populateStudentFilter() {
        const students = db.getStudents();
        const filterStudent = document.getElementById('filterStudent');
        
        if (!filterStudent) return;

        filterStudent.innerHTML = '<option value="">All Students</option>';
        students.forEach(student => {
            const option = document.createElement('option');
            option.value = student.id;
            option.textContent = `${student.name} (${student.rollNumber})`;
            filterStudent.appendChild(option);
        });
    }

    populateClassFilter() {
        const students = db.getStudents();
        const classes = [...new Set(students.map(s => s.class))];
        const filterClass = document.getElementById('filterClass');
        
        if (!filterClass) return;

        filterClass.innerHTML = '<option value="">All Classes</option>';
        classes.forEach(className => {
            const option = document.createElement('option');
            option.value = className;
            option.textContent = className;
            filterClass.appendChild(option);
        });
    }

    applyFilters() {
        const studentId = document.getElementById('filterStudent').value;
        const className = document.getElementById('filterClass').value;
        const date = document.getElementById('filterDate').value;
        const month = document.getElementById('filterMonth').value;
        const tbody = document.getElementById('attendanceRecordsBody');
        
        if (!tbody) return;

        let attendance = db.getAttendance();

        // Apply filters
        if (studentId) {
            attendance = attendance.filter(a => a.studentId === parseInt(studentId));
        }

        if (className) {
            const students = db.getStudents().filter(s => s.class === className);
            const studentIds = students.map(s => s.id);
            attendance = attendance.filter(a => studentIds.includes(a.studentId));
        }

        if (date) {
            attendance = attendance.filter(a => a.date === date);
        }

        if (month) {
            attendance = attendance.filter(a => a.date.startsWith(month));
        }

        if (attendance.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="no-data">No attendance records found</td></tr>';
            return;
        }

        const sortedAttendance = attendance.sort((a, b) => new Date(b.date) - new Date(a.date));

        tbody.innerHTML = sortedAttendance.map(record => {
            const student = db.getStudentById(record.studentId);
            return `
                <tr>
                    <td>${record.date}</td>
                    <td>${student ? student.name : 'Unknown'}</td>
                    <td>${student ? student.rollNumber : 'N/A'}</td>
                    <td>${student ? student.class : 'N/A'}</td>
                    <td>
                        <span class="badge ${record.status === 'present' ? 'badge-success' : 'badge-danger'}">
                            ${record.status.charAt(0).toUpperCase() + record.status.slice(1)}
                        </span>
                    </td>
                    <td>${new Date(record.timestamp).toLocaleDateString()}</td>
                </tr>
            `;
        }).join('');
    }

    clearFilters() {
        document.getElementById('filterStudent').value = '';
        document.getElementById('filterClass').value = '';
        document.getElementById('filterDate').value = '';
        document.getElementById('filterMonth').value = '';
        this.loadAttendanceRecords();
    }
}

// Global functions for onclick handlers
function applyFilters() {
    if (viewAttendanceManager) {
        viewAttendanceManager.applyFilters();
    }
}

function clearFilters() {
    if (viewAttendanceManager) {
        viewAttendanceManager.clearFilters();
    }
}

// Initialize view attendance manager
let viewAttendanceManager;
document.addEventListener('DOMContentLoaded', () => {
    viewAttendanceManager = new ViewAttendanceManager();
});
