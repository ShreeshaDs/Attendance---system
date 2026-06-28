// Shared JavaScript functionality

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

// Auth Class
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
        window.location.href = 'signup.php';
    }

    checkAuth() {
        if (!this.isAuthenticated()) {
            window.location.href = 'signup.php';
            return false;
        }
        return true;
    }
}

// Common UI Class
class CommonUI {
    static showMessage(element, message, type) {
        if (!element) return;
        
        element.textContent = message;
        element.className = `message ${type} show`;
        
        setTimeout(() => {
            element.classList.remove('show');
        }, 5000);
    }

    static setUserInfo() {
        const auth = new AuthSystem();
        const user = auth.getCurrentUser();
        const userNameElement = document.getElementById('userName');
        if (userNameElement && user) {
            userNameElement.textContent = user.fullName;
        }
    }

    static setupNavigation() {
        // Navigation is now handled by normal HTML links
        // No need for JavaScript navigation handling
    }

    static setTodayDate() {
        const today = new Date().toISOString().split('T')[0];
        const attendanceDate = document.getElementById('attendanceDate');
        const reportDate = document.getElementById('reportDate');
        
        if (attendanceDate) attendanceDate.value = today;
        if (reportDate) reportDate.value = today;
    }

    static exportToCSV(data, filename) {
        let csvContent = '';
        
        if (data.length > 0) {
            const headers = Object.keys(data[0]);
            csvContent = headers.join(',') + '\n';
            
            data.forEach(item => {
                const values = headers.map(header => {
                    const value = item[header];
                    return typeof value === 'string' ? `"${value}"` : value;
                });
                csvContent += values.join(',') + '\n';
            });
        }

        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
    }
}

// Global instances
let db;
let auth;

// Initialize shared components
document.addEventListener('DOMContentLoaded', () => {
    db = new Database();
    auth = new AuthSystem();
    
    // Check authentication
    auth.checkAuth();
    
    // Set user info
    CommonUI.setUserInfo();
    
    // Setup navigation
    CommonUI.setupNavigation();
    
    // Set today's date
    CommonUI.setTodayDate();
});

// Global functions
function logout() {
    auth.logout();
}
