// Add Student functionality
class AddStudentManager {
    constructor() {
        this.init();
    }

    init() {
        this.setupEventListeners();
    }

    setupEventListeners() {
        const addStudentForm = document.getElementById('addStudentForm');
        if (addStudentForm) {
            addStudentForm.addEventListener('submit', (e) => this.handleAddStudent(e));
        }
    }

    handleAddStudent(e) {
        e.preventDefault();
        
        const name = document.getElementById('studentName').value;
        const roll = document.getElementById('studentRoll').value;
        const studentClass = document.getElementById('studentClass').value;
        const email = document.getElementById('studentEmail').value;
        const phone = document.getElementById('studentPhone').value;
        const photoInput = document.getElementById('studentPhoto');
        const messageDiv = document.getElementById('addStudentMessage');

        // Check if roll number already exists
        const students = db.getStudents();
        if (students.some(s => s.rollNumber === roll)) {
            CommonUI.showMessage(messageDiv, 'Roll number already exists!', 'error');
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
                this.saveStudent(student, messageDiv);
            };
            reader.readAsDataURL(photoInput.files[0]);
        } else {
            this.saveStudent(student, messageDiv);
        }
    }

    saveStudent(student, messageDiv) {
        db.addStudent(student);
        CommonUI.showMessage(messageDiv, 'Student added successfully!', 'success');
        document.getElementById('addStudentForm').reset();
        
        // Refresh dashboard stats
        if (dashboardManager) {
            dashboardManager.loadDashboard();
        }
    }
}

// Global functions for onclick handlers
function clearStudentSearch() {
    document.getElementById('studentSearch').value = '';
    if (viewStudentsManager) {
        viewStudentsManager.loadStudents();
    }
}

function exportStudents() {
    const students = db.getStudents();
    if (students.length === 0) {
        alert('No students to export');
        return;
    }

    const exportData = students.map(student => ({
        ID: student.id,
        Name: student.name,
        RollNumber: student.rollNumber,
        Class: student.class,
        Email: student.email || '',
        Phone: student.phone || '',
        CreatedAt: student.createdAt
    }));

    CommonUI.exportToCSV(exportData, `students_${new Date().toISOString().split('T')[0]}.csv`);
}

// Initialize add student manager
let addStudentManager;
document.addEventListener('DOMContentLoaded', () => {
    addStudentManager = new AddStudentManager();
});
