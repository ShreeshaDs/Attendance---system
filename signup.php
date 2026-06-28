<?php
include "db.php";

if(isset($_POST['signup'])){

$name = $_POST['fullName'];
$email = $_POST['email'];
$password = $_POST['password'];

$sql = "INSERT INTO users (name,email,password)
VALUES ('$name','$email','$password')";

if($conn->query($sql) === TRUE){
$message = "Signup successful! You can now login.";
}else{
$message = "Error: " . $conn->error;
}

}
?>
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Attendance Management System - Authentication</title>

<link rel="stylesheet" href="styles.css">

<link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
</head>

<body>

<div class="auth-container">

<div class="auth-background">
<div class="auth-overlay"></div>
</div>

<div class="auth-card">

<div class="auth-header">
<h1 class="auth-title">Attendance System</h1>
<p class="auth-subtitle">Manage student attendance efficiently</p>
</div>

<!-- Sign In Form -->
<div id="signinForm" class="auth-form active">

<h2>Sign In</h2>

<form method="POST" action="login.php">

<div class="form-group">
<label>Email Address</label>

<div class="input-group">
<input type="email" name="email" required placeholder="Enter your email">
</div>

</div>

<div class="form-group">

<label>Password</label>

<div class="input-group">
<input type="password" name="password" required placeholder="Enter your password">
</div>

</div>

<button type="submit" name="login" class="btn btn-primary btn-full">
Sign In
</button>

</form>

<div class="auth-switch">
<p>Don't have an account? <a href="#" onclick="switchToSignup(); return false;">Sign Up</a></p>
</div>

</div>

<!-- Sign Up Form -->
<div id="signupForm" class="auth-form">

<h2>Sign Up</h2>

<form method="POST" action="signup.php">

<div class="form-group">

<label>Full Name</label>

<div class="input-group">
<input type="text" name="fullName" required placeholder="Enter your full name">
</div>

</div>

<div class="form-group">

<label>Email Address</label>

<div class="input-group">
<input type="email" name="email" required placeholder="Enter your email">
</div>

</div>

<div class="form-group">

<label>Password</label>

<div class="input-group">
<input type="password" name="password" required placeholder="Create a password">
</div>

</div>

<div class="form-group">

<label>Confirm Password</label>

<div class="input-group">
<input type="password" name="confirmPassword" required placeholder="Confirm your password">
</div>

</div>

<button type="submit" name="signup" class="btn btn-primary btn-full">
Sign Up
</button>

</form>

<div class="auth-switch">
<p>Already have an account? <a href="#" onclick="switchToSignin(); return false;">Sign In</a></p>
</div>

</div>

<div class="message">

<?php
if(isset($message)){
echo $message;
}
?>

</div>

</div>

</div>

<!-- Simple form switching script -->
<script>
function switchToSignup() {
    document.getElementById('signinForm').classList.remove('active');
    document.getElementById('signupForm').classList.add('active');
}

function switchToSignin() {
    document.getElementById('signupForm').classList.remove('active');
    document.getElementById('signinForm').classList.add('active');
}
</script>
</body>
</html>