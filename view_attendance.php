<?php
include "db.php";

$sql = "SELECT students.name, attendance.date, attendance.status
FROM attendance
JOIN students ON attendance.student_id = students.id";

$result = $conn->query($sql);

while($row = $result->fetch_assoc()){
echo $row['name']." - ".$row['date']." - ".$row['status']."<br>";
}
?>
