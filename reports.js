// Reports functionality
class ReportsManager {
    constructor() {
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.populateReportOptions();
    }

    setupEventListeners() {
        // Report buttons
        const generateBtn = document.querySelector('button[onclick="generateReport()"]');
        const downloadBtn = document.querySelector('button[onclick="downloadReport()"]');
        const printBtn = document.querySelector('button[onclick="printReport()"]');
        
        if (generateBtn) {
            generateBtn.addEventListener('click', () => this.generateReport());
        }
        
        if (downloadBtn) {
            downloadBtn.addEventListener('click', () => this.downloadReport());
        }
        
        if (printBtn) {
            printBtn.addEventListener('click', () => this.printReport());
        }
    }

    populateReportOptions() {
        this.populateStudentFilter();
        this.populateClassFilter();
    }

    populateStudentFilter() {
        const students = db.getStudents();
        const reportStudent = document.getElementById('reportStudent');
        
        if (!reportStudent) return;

        reportStudent.innerHTML = '<option value="">Select Student</option>';
        students.forEach(student => {
            const option = document.createElement('option');
            option.value = student.id;
            option.textContent = `${student.name} (${student.rollNumber})`;
            reportStudent.appendChild(option);
        });
    }

    populateClassFilter() {
        const students = db.getStudents();
        const classes = [...new Set(students.map(s => s.class))];
        const reportClass = document.getElementById('reportClass');
        
        if (!reportClass) return;

        reportClass.innerHTML = '<option value="">Select Class</option>';
        classes.forEach(className => {
            const option = document.createElement('option');
            option.value = className;
            option.textContent = className;
            reportClass.appendChild(option);
        });
    }

    generateReport() {
        const reportType = document.getElementById('reportType').value;
        const date = document.getElementById('reportDate').value;
        const studentId = document.getElementById('reportStudent').value;
        const className = document.getElementById('reportClass').value;
        const reportContent = document.getElementById('reportContent');

        if (!date && !studentId && !className) {
            alert('Please select report options');
            return;
        }

        let attendance = [];
        let reportTitle = '';

        switch(reportType) {
            case 'daily':
                attendance = db.getAttendanceByDate(date);
                reportTitle = `Daily Attendance Report - ${date}`;
                break;
            case 'monthly':
                const selectedDate = new Date(date);
                const year = selectedDate.getFullYear();
                const month = selectedDate.getMonth();
                
                attendance = db.getAttendance().filter(a => {
                    const attendanceDate = new Date(a.date);
                    return attendanceDate.getFullYear() === year && attendanceDate.getMonth() === month;
                });
                reportTitle = `Monthly Attendance Report - ${selectedDate.toLocaleDateString('en-US', { year: 'numeric', month: 'long' })}`;
                break;
            case 'student':
                attendance = db.getAttendanceByStudent(parseInt(studentId));
                const student = db.getStudentById(parseInt(studentId));
                reportTitle = `Student Attendance Report - ${student ? student.name : 'Unknown'}`;
                break;
            case 'class':
                const students = db.getStudents().filter(s => s.class === className);
                const studentIds = students.map(s => s.id);
                attendance = db.getAttendance().filter(a => studentIds.includes(a.studentId));
                reportTitle = `Class Attendance Report - ${className}`;
                break;
        }

        this.displayReport(reportTitle, attendance);
    }

    displayReport(title, attendance) {
        const reportContent = document.getElementById('reportContent');
        if (!reportContent) return;

        if (attendance.length === 0) {
            reportContent.innerHTML = `
                <div class="report-placeholder">
                    <span class="placeholder-icon">📊</span>
                    <h3>No Data Available</h3>
                    <p>No attendance records found for the selected criteria</p>
                </div>
            `;
            return;
        }

        const totalRecords = attendance.length;
        const presentRecords = attendance.filter(a => a.status === 'present').length;
        const absentRecords = attendance.filter(a => a.status === 'absent').length;
        const percentage = totalRecords > 0 ? ((presentRecords / totalRecords) * 100).toFixed(2) : 0;

        let reportHTML = `
            <div class="report-header">
                <h3>${title}</h3>
                <div class="report-summary">
                    <div class="summary-item">
                        <span class="summary-label">Total Records:</span>
                        <span class="summary-value">${totalRecords}</span>
                    </div>
                    <div class="summary-item">
                        <span class="summary-label">Present:</span>
                        <span class="summary-value present">${presentRecords}</span>
                    </div>
                    <div class="summary-item">
                        <span class="summary-label">Absent:</span>
                        <span class="summary-value absent">${absentRecords}</span>
                    </div>
                    <div class="summary-item">
                        <span class="summary-label">Attendance Rate:</span>
                        <span class="summary-value percentage">${percentage}%</span>
                    </div>
                </div>
            </div>
            <div class="report-table-container">
                <table class="report-table">
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Student Name</th>
                            <th>Roll Number</th>
                            <th>Class</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
        `;

        const sortedAttendance = attendance.sort((a, b) => new Date(b.date) - new Date(a.date));

        sortedAttendance.forEach(record => {
            const student = db.getStudentById(record.studentId);
            if (student) {
                reportHTML += `
                    <tr>
                        <td>${record.date}</td>
                        <td>${student.name}</td>
                        <td>${student.rollNumber}</td>
                        <td>${student.class}</td>
                        <td>
                            <span class="badge ${record.status === 'present' ? 'badge-success' : 'badge-danger'}">
                                ${record.status.charAt(0).toUpperCase() + record.status.slice(1)}
                            </span>
                        </td>
                    </tr>
                `;
            }
        });

        reportHTML += `
                    </tbody>
                </table>
            </div>
        `;

        reportContent.innerHTML = reportHTML;
    }

    downloadReport() {
        const reportContent = document.getElementById('reportContent');
        const reportTable = reportContent.querySelector('.report-table');
        
        if (!reportTable) {
            alert('Please generate a report first');
            return;
        }

        // Create CSV content
        let csvContent = 'Date,Student Name,Roll Number,Class,Status\n';
        
        const rows = reportTable.querySelectorAll('tbody tr');
        rows.forEach(row => {
            const cells = row.querySelectorAll('td');
            const rowData = Array.from(cells).map(cell => {
                let text = cell.textContent.trim();
                // Remove badge text and clean up
                text = text.replace(/Present|Absent/g, '').trim();
                return `"${text}"`;
            });
            csvContent += rowData.join(',') + '\n';
        });

        // Add summary
        const summaryItems = reportContent.querySelectorAll('.summary-item');
        if (summaryItems.length > 0) {
            csvContent += '\nSummary\n';
            summaryItems.forEach(item => {
                const label = item.querySelector('.summary-label').textContent.trim();
                const value = item.querySelector('.summary-value').textContent.trim();
                csvContent += `"${label}","${value}"\n`;
            });
        }

        // Download CSV
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `attendance_report_${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
    }

    printReport() {
        const reportContent = document.getElementById('reportContent');
        if (!reportContent || reportContent.querySelector('.report-placeholder')) {
            alert('Please generate a report first');
            return;
        }

        window.print();
    }
}

// Global functions for onclick handlers
function generateReport() {
    if (reportsManager) {
        reportsManager.generateReport();
    }
}

function downloadReport() {
    if (reportsManager) {
        reportsManager.downloadReport();
    }
}

function printReport() {
    if (reportsManager) {
        reportsManager.printReport();
    }
}

// Initialize reports manager
let reportsManager;
document.addEventListener('DOMContentLoaded', () => {
    reportsManager = new ReportsManager();
});
