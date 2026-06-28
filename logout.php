<?php
session_start();
session_destroy();
?>
<script>
sessionStorage.removeItem('currentUser');
sessionStorage.removeItem('isLoggedIn');
window.location.href = 'signup.php';
</script>
