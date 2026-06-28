<?php
include "db.php";

if(isset($_POST['add_student'])){

$name = $_POST['name'];
$roll = $_POST['roll_number'];
$class = $_POST['class'];

$sql = "INSERT INTO students (name, roll_number, class)
VALUES ('$name','$roll','$class')";

if($conn->query($sql) === TRUE){
echo "Student added successfully";
}else{
echo "Error: " . $conn->error;
}

}
?>