<?php
include "db.php";

if(isset($_POST['login'])){

$email = $_POST['email'];
$password = $_POST['password'];

$sql = "SELECT * FROM users WHERE email='$email' AND password='$password'";
$result = $conn->query($sql);

if($result->num_rows > 0){
    $user = $result->fetch_assoc();
    
    // Set session for JavaScript
    session_start();
    $_SESSION['user'] = $user;
    $_SESSION['isLoggedIn'] = true;
    
    header("Location: ./index.php");
    exit();

}else{

echo "Invalid email or password";

}

}
?>