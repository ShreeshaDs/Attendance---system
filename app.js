// Main Application JavaScript
class AttendanceApp {
    constructor() {
        this.db = new Database();
        this.auth = new AuthSystem();
        this.currentSection = 'dashboard';
        this.init();
    }

    init() {
        // Check authentication
        if (!this.auth.isAuthenticated()) {
            window.location.href = 'signup.php';
            return;
        }

        // Set user info
        this.setUserInfo();
        
        // Setup navigation
        this.setupNavigation();
        
        // Setup event listeners
        this.setupEventListeners();
        
        // Load initial data
        this.loadDashboard();
        
        // Set today's date as default
        this.setTodayDate();
    }

    setUserInfo() {
        const user = this.auth.getCurrentUser();
        const userNameElement = document.getElementById('userName');
        if (userNameElement && user) {
            userNameElement.textContent = user.fullName;
        }
    }

    setupNavigation() {
        const navLinks = document.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const section = link.dataset.section;
                this.showSection(section);
                
                // Update active state
                navLinks.forEach(l => l.classList.remove('active'));
                link.classList.add('active');
            });
        });
    }

    setupEventListeners() {
        // Add Student Form
        const addStudentForm = document.getElementById('addStudentForm');
        if (addStudentForm) {
            addStudentForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleAddStudent();
            });
        }

        // Student Search
        const studentSearch = document.getElementById('studentSearch');
        if (studentSearch) {
            studentSearch.addEventListener('input', () => {
                this.searchStudents();
            });
        }

        // Attendance Search
        const attendanceSearch = document.getElementById('attendanceSearch');
        if (attendanceSearch) {
            attendanceSearch.addEventListener('input', () => {
                this.searchAttendanceStudents();
            });
        }

        // Attendance Date Change
        const attendanceDate = document.getElementById('attendanceDate');
        if (attendanceDate) {
            attendanceDate.addEventListener('change', () => {
                this.loadAttendanceStudents();
            });
        }

        // Filter controls
        this.setupFilterListeners();

        // Report controls
        this.setupReportListeners();
    }

    setupFilterListeners() {
        const applyFiltersBtn = document.querySelector('button[onclick="applyFilters()"]');
        const clearFiltersBtn = document.querySelector('button[onclick="clearFilters()"]');
        
        if (applyFiltersBtn) {
            applyFiltersBtn.addEventListener('click', () => this.applyFilters());
        }
        
        if (clearFiltersBtn) {
            clearFiltersBtn.addEventListener('click', () => this.clearFilters());
        }
    }

    setupReportListeners() {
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

    showSection(sectionName) {
        const sections = document.querySelectorAll('.content-section');
        sections.forEach(section => {
            section.classList.remove('active');
        });

        const targetSection = document.getElementById(`${sectionName}-section`);
        if (targetSection) {
            targetSection.classList.add('active');
            this.currentSection = sectionName;
            
            // Load section-specific data
            this.loadSectionData(sectionName);
        }
    }

    loadSectionData(sectionName) {
        switch(sectionName) {
            case 'dashboard':
                this.loadDashboard();
                break;
            case 'view-students':
                this.loadStudents();
                break;
            case 'mark-attendance':
                this.loadAttendanceStudents();
                break;
            case 'view-attendance':
                this.loadAttendanceRecords();
                this.populateFilters();
                break;
            case 'reports':
                this.populateReportOptions();
                break;
        }
    }

    setTodayDate() {
        const today = new Date().toISOString().split('T')[0];
        const attendanceDate = document.getElementById('attendanceDate');
        const reportDate = document.getElementById('reportDate');
        
        if (attendanceDate) attendanceDate.value = today;
        if (reportDate) reportDate.value = today;
    }

    // Dashboard Methods
    loadDashboard() {
        const students = this.db.getStudents();
        const today = new Date().toISOString().split('T')[0];
        const todayAttendance = this.db.getAttendanceByDate(today);
        
        // Update stats
        this.updateStat('totalStudents', students.length);
        this.updateStat('todayAttendance', todayAttendance.length);
        this.updateStat('presentToday', todayAttendance.filter(a => a.status === 'present').length);
        this.updateStat('absentToday', todayAttendance.filter(a => a.status === 'absent').length);
        
        // Load recent activity
        this.loadRecentActivity();
    }

    updateStat(elementId, value) {
        const element = document.getElementById(elementId);
        if (element) {
            element.textContent = value;
        }
    }

    loadRecentActivity() {
        const activityDiv = document.getElementById('recentActivity');
        if (!activityDiv) return;

        const attendance = this.db.getAttendance();
        const recentActivity = attendance
            .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
            .slice(0, 5);

        if (recentActivity.length === 0) {
            activityDiv.innerHTML = '<p class="no-data">No recent activity</p>';
            return;
        }

        activityDiv.innerHTML = recentActivity.map(record => {
            const student = this.db.getStudentById(record.studentId);
            const date = new Date(record.timestamp);
            return `
                <div class="activity-item">
                    <span class="activity-status ${record.status}">
                        ${record.status === 'present' ? '✅' : '❌'}
                    </span>
                    <div class="activity-details">
                        <strong>${student ? student.name : 'Unknown'}</strong>
                        marked ${record.status}
                        <small>${date.toLocaleDateString()} ${date.toLocaleTimeString()}</small>
                    </div>
                </div>
            `;
        }).join('');
    }

    // Student Management Methods
    handleAddStudent() {
        const name = document.getElementById('studentName').value;
        const roll = document.getElementById('studentRoll').value;
        const studentClass = document.getElementById('studentClass').value;
        const email = document.getElementById('studentEmail').value;
        const phone = document.getElementById('studentPhone').value;
        const photoInput = document.getElementById('studentPhoto');
        const messageDiv = document.getElementById('addStudentMessage');

        // Check if roll number already exists
        const students = this.db.getStudents();
        if (students.some(s => s.rollNumber === roll)) {
            this.showMessage(messageDiv, 'Roll number already exists!', 'error');
            return;
        }

        const student = {
            name: name,
            rollNumber: roll,
            class: studentClass,
            email: email,
            phone: phone,
            photo: null,
            createdAt: new Date().toISOString()
        };

        // Handle photo upload
        if (photoInput.files && photoInput.files[0]) {
            const reader = new FileReader();
            reader.onload = (e) => {
                student.photo = e.target.result;
                this.db.addStudent(student);
                this.showMessage(messageDiv, 'Student added successfully!', 'success');
                document.getElementById('addStudentForm').reset();
            };
            reader.readAsDataURL(photoInput.files[0]);
        } else {
            this.db.addStudent(student);
            this.showMessage(messageDiv, 'Student added successfully!', 'success');
            document.getElementById('addStudentForm').reset();
        }
    }

    loadStudents() {
        const students = this.db.getStudents();
        const tbody = document.getElementById('studentsTableBody');
        
        if (!tbody) return;

        if (students.length === 0) {
            tbody.innerHTML = '<tr><td colspan="8" class="no-data">No students found</td></tr>';
            return;
        }

        tbody.innerHTML = students.map(student => `
            <tr>
                <td>${student.id}</td>
                <td>
                    ${student.photo ? 
                        `<img src="${student.photo}" alt="${student.name}" class="student-photo">` : 
                        '<span class="no-photo">👤</span>'
                    }
                </td>
                <td>${student.name}</td>
                <td>${student.rollNumber}</td>
                <td>${student.class}</td>
                <td>${student.email || '-'}</td>
                <td>${student.phone || '-'}</td>
                <td>
                    <button class="btn btn-danger btn-sm" onclick="app.deleteStudent(${student.id})">
                        Delete
                    </button>
                </td>
            </tr>
        `).join('');
    }

    searchStudents() {
        const searchTerm = document.getElementById('studentSearch').value.toLowerCase();
        const students = this.db.getStudents();
        const tbody = document.getElementById('studentsTableBody');
        
        if (!tbody) return;

        const filteredStudents = students.filter(student => 
            student.name.toLowerCase().includes(searchTerm) ||
            student.rollNumber.toLowerCase().includes(searchTerm) ||
            student.class.toLowerCase().includes(searchTerm) ||
            (student.email && student.email.toLowerCase().includes(searchTerm))
        );

        if (filteredStudents.length === 0) {
            tbody.innerHTML = '<tr><td colspan="8" class="no-data">No students found</td></tr>';
            return;
        }

        tbody.innerHTML = filteredStudents.map(student => `
            <tr>
                <td>${student.id}</td>
                <td>
                    ${student.photo ? 
                        `<img src="${student.photo}" alt="${student.name}" class="student-photo">` : 
                        '<span class="no-photo">👤</span>'
                    }
                </td>
                <td>${student.name}</td>
                <td>${student.rollNumber}</td>
                <td>${student.class}</td>
                <td>${student.email || '-'}</td>
                <td>${student.phone || '-'}</td>
                <td>
                    <button class="btn btn-danger btn-sm" onclick="app.deleteStudent(${student.id})">
                        Delete
                    </button>
                </td>
            </tr>
        `).join('');
    }

    deleteStudent(id) {
        if (confirm('Are you sure you want to delete this student?')) {
            this.db.deleteStudent(id);
            this.loadStudents();
            this.loadDashboard();
        }
    }

    // Attendance Methods
    loadAttendanceStudents() {
        const students = this.db.getStudents();
        const tbody = document.getElementById('attendanceTableBody');
        const date = document.getElementById('attendanceDate').value;
        
        if (!tbody) return;

        if (students.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="no-data">No students found</td></tr>';
            return;
        }

        tbody.innerHTML = students.map(student => {
            const existingAttendance = this.db.getAttendanceByDate(date).find(a => a.studentId === student.id);
            return `
                <tr>
                    <td>
                        <input type="checkbox" class="student-checkbox" value="${student.id}">
                    </td>
                    <td>
                        ${student.photo ? 
                            `<img src="${student.photo}" alt="${student.name}" class="student-photo">` : 
                            '<span class="no-photo">👤</span>'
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
        const students = this.db.getStudents();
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
            const existingAttendance = this.db.getAttendanceByDate(date).find(a => a.studentId === student.id);
            return `
                <tr>
                    <td>
                        <input type="checkbox" class="student-checkbox" value="${student.id}">
                    </td>
                    <td>
                        ${student.photo ? 
                            `<img src="${student.photo}" alt="${student.name}" class="student-photo">` : 
                            '<span class="no-photo">👤</span>'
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
        const students = this.db.getStudents();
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
                this.db.updateAttendance(student.id, date, status);
            }
        });

        this.showMessage(messageDiv, `Attendance saved for ${attendanceCount} students!`, 'success');
        this.loadDashboard();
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

    // View Attendance Methods
    loadAttendanceRecords() {
        const attendance = this.db.getAttendance();
        const tbody = document.getElementById('attendanceRecordsBody');
        
        if (!tbody) return;

        if (attendance.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="no-data">No attendance records found</td></tr>';
            return;
        }

        const sortedAttendance = attendance.sort((a, b) => new Date(b.date) - new Date(a.date));

        tbody.innerHTML = sortedAttendance.map(record => {
            const student = this.db.getStudentById(record.studentId);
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
        const students = this.db.getStudents();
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
        const students = this.db.getStudents();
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

        let attendance = this.db.getAttendance();

        // Apply filters
        if (studentId) {
            attendance = attendance.filter(a => a.studentId === parseInt(studentId));
        }

        if (className) {
            const students = this.db.getStudents().filter(s => s.class === className);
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
            const student = this.db.getStudentById(record.studentId);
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

    // Report Methods
    populateReportOptions() {
        this.populateStudentFilter();
        this.populateClassFilter();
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
                attendance = this.db.getAttendanceByDate(date);
                reportTitle = `Daily Attendance Report - ${date}`;
                break;
            case 'monthly':
                const selectedDate = new Date(date);
                const year = selectedDate.getFullYear();
                const month = selectedDate.getMonth();
                
                attendance = this.db.getAttendance().filter(a => {
                    const attendanceDate = new Date(a.date);
                    return attendanceDate.getFullYear() === year && attendanceDate.getMonth() === month;
                });
                reportTitle = `Monthly Attendance Report - ${selectedDate.toLocaleDateString('en-US', { year: 'numeric', month: 'long' })}`;
                break;
            case 'student':
                attendance = this.db.getAttendanceByStudent(parseInt(studentId));
                const student = this.db.getStudentById(parseInt(studentId));
                reportTitle = `Student Attendance Report - ${student ? student.name : 'Unknown'}`;
                break;
            case 'class':
                const students = this.db.getStudents().filter(s => s.class === className);
                const studentIds = students.map(s => s.id);
                attendance = this.db.getAttendance().filter(a => studentIds.includes(a.studentId));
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
            const student = this.db.getStudentById(record.studentId);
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

    // Utility Methods
    showMessage(element, message, type) {
        if (!element) return;
        
        element.textContent = message;
        element.className = `message ${type} show`;
        
        setTimeout(() => {
            element.classList.remove('show');
        }, 5000);
    }

    logout() {
        this.auth.logout();
    }
}

// Database Class
class Database {
    constructor() {
        this.initializeDatabase();
    }

    initializeDatabase() {
        if (!localStorage.getItem('students')) {
            localStorage.setItem('students', JSON.stringify([]));
        }
        if (!localStorage.getItem('attendance')) {
            localStorage.setItem('attendance', JSON.stringify([]));
        }
        if (!localStorage.getItem('studentIdCounter')) {
            localStorage.setItem('studentIdCounter', '1');
        }
    }

    // Student Management
    addStudent(student) {
        const students = this.getStudents();
        const id = parseInt(localStorage.getItem('studentIdCounter'));
        student.id = id;
        students.push(student);
        localStorage.setItem('students', JSON.stringify(students));
        localStorage.setItem('studentIdCounter', (id + 1).toString());
        return student;
    }

    getStudents() {
        return JSON.parse(localStorage.getItem('students') || '[]');
    }

    getStudentById(id) {
        const students = this.getStudents();
        return students.find(s => s.id === parseInt(id));
    }

    deleteStudent(id) {
        const students = this.getStudents();
        const filteredStudents = students.filter(s => s.id !== parseInt(id));
        localStorage.setItem('students', JSON.stringify(filteredStudents));
        
        // Also delete attendance records for this student
        const attendance = this.getAttendance();
        const filteredAttendance = attendance.filter(a => a.studentId !== parseInt(id));
        localStorage.setItem('attendance', JSON.stringify(filteredAttendance));
        
        return true;
    }

    // Attendance Management
    addAttendance(attendance) {
        const attendanceRecords = this.getAttendance();
        attendanceRecords.push(attendance);
        localStorage.setItem('attendance', JSON.stringify(attendanceRecords));
        return attendance;
    }

    getAttendance() {
        return JSON.parse(localStorage.getItem('attendance') || '[]');
    }

    getAttendanceByDate(date) {
        const attendance = this.getAttendance();
        return attendance.filter(a => a.date === date);
    }

    getAttendanceByStudent(studentId) {
        const attendance = this.getAttendance();
        return attendance.filter(a => a.studentId === parseInt(studentId));
    }

    updateAttendance(studentId, date, status) {
        const attendance = this.getAttendance();
        const index = attendance.findIndex(a => a.studentId === parseInt(studentId) && a.date === date);
        
        if (index !== -1) {
            attendance[index].status = status;
            attendance[index].timestamp = new Date().toISOString();
        } else {
            attendance.push({
                studentId: parseInt(studentId),
                date: date,
                status: status,
                timestamp: new Date().toISOString()
            });
        }
        
        localStorage.setItem('attendance', JSON.stringify(attendance));
        return true;
    }
}

// Auth Class (for dashboard)
class AuthSystem {
    isAuthenticated() {
        return sessionStorage.getItem('isLoggedIn') === 'true';
    }

    getCurrentUser() {
        const user = sessionStorage.getItem('currentUser');
        return user ? JSON.parse(user) : null;
    }

    logout() {
        sessionStorage.removeItem('currentUser');
        sessionStorage.removeItem('isLoggedIn');
        window.location.href = 'auth.html';
    }
}

// Global functions for onclick handlers
function showSection(sectionName) {
    app.showSection(sectionName);
}

function logout() {
    app.logout();
}

function clearStudentSearch() {
    document.getElementById('studentSearch').value = '';
    app.loadStudents();
}

function exportStudents() {
    const students = app.db.getStudents();
    if (students.length === 0) {
        alert('No students to export');
        return;
    }

    let csvContent = 'ID,Name,Roll Number,Class,Email,Phone,Created At\n';
    students.forEach(student => {
        csvContent += `"${student.id}","${student.name}","${student.rollNumber}","${student.class}","${student.email || ''}","${student.phone || ''}","${student.createdAt}"\n`;
    });

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `students_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
}

function markAllPresent() {
    app.markAllPresent();
}

function markAllAbsent() {
    app.markAllAbsent();
}

function clearAllAttendance() {
    app.clearAllAttendance();
}

function toggleSelectAll() {
    app.toggleSelectAll();
}

function saveAttendance() {
    app.saveAttendance();
}

function applyFilters() {
    app.applyFilters();
}

function clearFilters() {
    app.clearFilters();
}

function generateReport() {
    app.generateReport();
}

function downloadReport() {
    app.downloadReport();
}

function printReport() {
    app.printReport();
}

// Initialize app
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new AttendanceApp();
});
