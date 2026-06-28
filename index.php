<?php
session_start();
$user = isset($_SESSION['user']) ? $_SESSION['user'] : null;
$isLoggedIn = isset($_SESSION['isLoggedIn']) ? $_SESSION['isLoggedIn'] : false;
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Attendance Management System - Dashboard</title>
    <link rel="stylesheet" href="styles.css">
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
</head>
<body>
    <?php if (!$isLoggedIn): ?>
        <script>
        sessionStorage.setItem('isLoggedIn', 'false');
        window.location.href = 'signup.php';
        </script>
    <?php else: ?>
        <script>
        sessionStorage.setItem('isLoggedIn', 'true');
        sessionStorage.setItem('currentUser', JSON.stringify({
            id: <?php echo $user['id']; ?>,
            fullName: '<?php echo $user['name']; ?>',
            email: '<?php echo $user['email']; ?>'
        }));
        </script>
    <?php endif; ?>

    <div class="app-container">
        <!-- Top Navigation -->
        <nav class="navbar">
            <div class="navbar-brand">
                <h1>Attendance System</h1>
            </div>
            
            <div class="navbar-menu">
                <a href="index.html" class="nav-link active">
                    Dashboard
                </a>
                <a href="add-student.html" class="nav-link">
                    Add Student
                </a>
                <a href="view-students.html" class="nav-link">
                    View Students
                </a>
                <a href="mark-attendance.html" class="nav-link">
                    Mark Attendance
                </a>
                <a href="view-attendance.html" class="nav-link">
                    View Attendance
                </a>
                <a href="reports.html" class="nav-link">
                    Reports
                </a>
            </div>

            <div class="navbar-actions">
                <div class="user-info">
                    <span class="user-name" id="userName"><?php echo $user['name']; ?></span>
                </div>
                <a href="logout.php" class="btn btn-secondary btn-sm">
                    Logout
                </a>
            </div>
        </nav>

        <!-- Main Content -->
        <main class="main-content">
            <section class="dashboard">
                <div class="dashboard-header">
                    <h2>Dashboard Overview</h2>
                    <p>Manage your attendance system efficiently</p>
                </div>

                <div class="stats-grid">
                    <div class="stat-card">
                        <div class="stat-icon">
                            📚
                        </div>
                        <div class="stat-content">
                            <h3>Total Students</h3>
                            <p class="stat-number" id="totalStudents">0</p>
                        </div>
                    </div>

                    <div class="stat-card">
                        <div class="stat-icon">
                            ✅
                        </div>
                        <div class="stat-content">
                            <h3>Present Today</h3>
                            <p class="stat-number" id="presentToday">0</p>
                        </div>
                    </div>

                    <div class="stat-card">
                        <div class="stat-icon">
                            ❌
                        </div>
                        <div class="stat-content">
                            <h3>Absent Today</h3>
                            <p class="stat-number" id="absentToday">0</p>
                        </div>
                    </div>
                </div>

                <div class="dashboard-widgets">
                    <div class="widget">
                        <h3>Recent Activity</h3>
                        <div id="recentActivity" class="activity-list">
                            <p class="no-data">No recent activity</p>
                        </div>
                    </div>
                    <div class="widget">
                        <h3>Quick Actions</h3>
                        <div class="quick-actions">
                            <a href="add-student.html" class="btn btn-primary">
                                Add Student
                            </a>
                            <a href="mark-attendance.html" class="btn btn-success">
                                Mark Attendance
                            </a>
                            <a href="reports.html" class="btn btn-info">
                                Generate Report
                            </a>
                        </div>
                    </div>
                </div>
            </section>
        </main>
    </div>

    <script src="js/shared.js"></script>
    <script src="js/dashboard.js"></script>
</body>
</html>
