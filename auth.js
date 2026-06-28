// Authentication System
class AuthSystem {
    constructor() {
        this.initializeAuth();
        this.setupEventListeners();
    }

    initializeAuth() {
        // Check if user is already logged in
        if (this.isAuthenticated()) {
            window.location.href = 'signup.php';
        }
    }

    setupEventListeners() {
        // Login form - let PHP handle the submission
        const signinForm = document.getElementById('signinForm');
        if (signinForm) {
            // Don't interfere with PHP form submission
        }

        // Register form - let PHP handle the submission  
        const signupForm = document.getElementById('signupForm');
        if (signupForm) {
            // Don't interfere with PHP form submission
        }
    }

    handleLogin() {
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;
        const messageDiv = document.getElementById('authMessage');

        // Get users from localStorage
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        
        // Find user
        const user = users.find(u => u.email === email && u.password === password);
        
        if (user) {
            // Set session
            sessionStorage.setItem('currentUser', JSON.stringify(user));
            sessionStorage.setItem('isLoggedIn', 'true');
            
            this.showMessage(messageDiv, 'Login successful! Redirecting...', 'success');
            
            // Redirect to dashboard
            setTimeout(() => {
                window.location.href = 'signup.php';
            }, 1500);
        } else {
            this.showMessage(messageDiv, 'Invalid email or password!', 'error');
        }
    }

    handleRegister() {
        const fullName = document.getElementById('fullName').value;
        const email = document.getElementById('signupEmail').value;
        const password = document.getElementById('signupPassword').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        const messageDiv = document.getElementById('authMessage');

        // Validation
        if (password !== confirmPassword) {
            this.showMessage(messageDiv, 'Passwords do not match!', 'error');
            return;
        }

        if (password.length < 6) {
            this.showMessage(messageDiv, 'Password must be at least 6 characters!', 'error');
            return;
        }

        // Get existing users
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        
        // Check if user already exists
        if (users.find(u => u.email === email)) {
            this.showMessage(messageDiv, 'User with this email already exists!', 'error');
            return;
        }

        // Create new user
        const newUser = {
            id: Date.now(),
            fullName: fullName,
            email: email,
            password: password,
            createdAt: new Date().toISOString()
        };

        // Save user
        users.push(newUser);
        localStorage.setItem('users', JSON.stringify(users));

        this.showMessage(messageDiv, 'Registration successful! Please login...', 'success');

        // Clear form
        document.getElementById('registerForm').reset();

        // Switch to login form after 2 seconds
        setTimeout(() => {
            this.switchToSignin();
        }, 2000);
    }

    isAuthenticated() {
        return sessionStorage.getItem('isLoggedIn') === 'true';
    }

    getCurrentUser() {
        const user = sessionStorage.getItem('currentUser');
        return user ? JSON.parse(user) : null;
    }

    logout() {
        sessionStorage.removeItem('currentUser');
        sessionStorage.removeItem('isLoggedIn');
        window.location.href = 'signup.php';
    }

    showMessage(element, message, type) {
        if (!element) return;
        
        element.textContent = message;
        element.className = `message ${type} show`;
        
        setTimeout(() => {
            element.classList.remove('show');
        }, 5000);
    }

    switchToSignup() {
        document.getElementById('signinForm').classList.remove('active');
        document.getElementById('signupForm').classList.add('active');
        document.getElementById('authMessage').classList.remove('show');
    }

    switchToSignin() {
        document.getElementById('signupForm').classList.remove('active');
        document.getElementById('signinForm').classList.add('active');
        document.getElementById('authMessage').classList.remove('show');
    }
}

// Global functions for onclick handlers
function switchToSignup() {
    auth.switchToSignup();
}

function switchToSignin() {
    auth.switchToSignin();
}

// Initialize auth system
let auth;
document.addEventListener('DOMContentLoaded', () => {
    auth = new AuthSystem();
});
