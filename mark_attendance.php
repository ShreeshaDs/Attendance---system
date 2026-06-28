<?php
include "db.php";

if(isset($_POST['mark_attendance'])){

$student_id = $_POST['student_id'];
$date = date("Y-m-d");
$status = $_POST['status'];

$sql = "INSERT INTO attendance (student_id,date,status)
VALUES ('$student_id','$date','$status')";

if($conn->query($sql) === TRUE){
echo "Attendance marked";
}else{
echo "Error: " . $conn->error;
}

}
?>
