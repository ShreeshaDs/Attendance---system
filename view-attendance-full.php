<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Attendance Management System - View Attendance</title>
    <link rel="stylesheet" href="styles.css">
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
</head>
<body>
    <div class="app-container">
        <!-- Top Navigation -->
        <nav class="navbar">
            <div class="navbar-brand">
                <h1>Attendance System</h1>
            </div>
            
            <div class="navbar-menu">
                <a href="index.php" class="nav-link">
                    Dashboard
                </a>
                <a href="add-student.html" class="nav-link">
                    Add Student
                </a>
                <a href="view-students.html" class="nav-link">
                    View Students
                </a>
                <a href="mark-attendance-simple.html" class="nav-link">
                    Mark Attendance
                </a>
                <a href="view-attendance.php" class="nav-link active">
                    View Attendance
                </a>
                <a href="reports.html" class="nav-link">
                    Reports
                </a>
            </div>

            <div class="navbar-actions">
                <div class="user-info">
                    <span class="user-name" id="userName">Admin</span>
                </div>
                <a href="logout.php" class="btn btn-secondary btn-sm">
                    Logout
                </a>
            </div>
        </nav>

        <!-- Main Content -->
        <main class="main-content">
            <section class="content-section active">
                <div class="section-header">
                    <h2>View Attendance Records</h2>
                    <p>Check student attendance history</p>
                </div>

                <div class="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Student Name</th>
                                <th>Date</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            <?php
                            include "db.php";
                            
                            $sql = "SELECT students.name, attendance.date, attendance.status
                            FROM attendance
                            JOIN students ON attendance.student_id = students.id
                            ORDER BY attendance.date DESC";
                            
                            $result = $conn->query($sql);
                            
                            if($result->num_rows > 0){
                                while($row = $result->fetch_assoc()){
                                    echo "<tr>";
                                    echo "<td>" . $row['name'] . "</td>";
                                    echo "<td>" . $row['date'] . "</td>";
                                    echo "<td><span class='status-badge " . strtolower($row['status']) . "'>" . $row['status'] . "</span></td>";
                                    echo "</tr>";
                                }
                            } else {
                                echo "<tr><td colspan='3' class='no-data'>No attendance records found</td></tr>";
                            }
                            ?>
                        </tbody>
                    </table>
                </div>
            </section>
        </main>
    </div>

    <style>
    .status-badge {
        padding: 4px 8px;
        border-radius: 12px;
        font-size: 12px;
        font-weight: 500;
    }
    .present {
        background-color: #d4edda;
        color: #155724;
    }
    .absent {
        background-color: #f8d7da;
        color: #721c24;
    }
    .late {
        background-color: #fff3cd;
        color: #856404;
    }
    </style>
</body>
</html>
