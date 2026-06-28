// Dashboard functionality
class DashboardManager {
    constructor() {
        this.init();
    }

    init() {
        // Load dashboard on page load
        this.loadDashboard();
    }

    loadDashboard() {
        const students = db.getStudents();
        const today = new Date().toISOString().split('T')[0];
        const todayAttendance = db.getAttendanceByDate(today);
        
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

        const attendance = db.getAttendance();
        const recentActivity = attendance
            .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
            .slice(0, 5);

        if (recentActivity.length === 0) {
            activityDiv.innerHTML = '<p class="no-data">No recent activity</p>';
            return;
        }

        activityDiv.innerHTML = recentActivity.map(record => {
            const student = db.getStudentById(record.studentId);
            const date = new Date(record.timestamp);
            return `
                <div class="activity-item">
                    <span class="activity-status ${record.status}">
                        ${record.status === 'present' ? 'Present' : 'Absent'}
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
}

// Initialize dashboard manager
let dashboardManager;
document.addEventListener('DOMContentLoaded', () => {
    dashboardManager = new DashboardManager();
});
