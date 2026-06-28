// View Students functionality
class ViewStudentsManager {
    constructor() {
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadStudents();
    }

    setupEventListeners() {
        const studentSearch = document.getElementById('studentSearch');
        if (studentSearch) {
            studentSearch.addEventListener('input', () => this.searchStudents());
        }
    }

    loadStudents() {
        const students = db.getStudents();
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
                        '<span class="no-photo">No Photo</span>'
                    }
                </td>
                <td>${student.name}</td>
                <td>${student.rollNumber}</td>
                <td>${student.class}</td>
                <td>${student.email || '-'}</td>
                <td>${student.phone || '-'}</td>
                <td>
                    <button class="btn btn-danger btn-sm" onclick="viewStudentsManager.deleteStudent(${student.id})">
                        Delete
                    </button>
                </td>
            </tr>
        `).join('');
    }

    searchStudents() {
        const searchTerm = document.getElementById('studentSearch').value.toLowerCase();
        const students = db.getStudents();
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
                        '<span class="no-photo">No Photo</span>'
                    }
                </td>
                <td>${student.name}</td>
                <td>${student.rollNumber}</td>
                <td>${student.class}</td>
                <td>${student.email || '-'}</td>
                <td>${student.phone || '-'}</td>
                <td>
                    <button class="btn btn-danger btn-sm" onclick="viewStudentsManager.deleteStudent(${student.id})">
                        Delete
                    </button>
                </td>
            </tr>
        `).join('');
    }

    deleteStudent(id) {
        if (confirm('Are you sure you want to delete this student?')) {
            db.deleteStudent(id);
            this.loadStudents();
            
            // Refresh dashboard stats
            if (dashboardManager) {
                dashboardManager.loadDashboard();
            }
        }
    }
}

// Initialize view students manager
let viewStudentsManager;
document.addEventListener('DOMContentLoaded', () => {
    viewStudentsManager = new ViewStudentsManager();
});
