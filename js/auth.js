if (window.location.pathname.includes('index.html') || window.location.pathname.endsWith('/')) {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
    if (currentUser) {
        window.location.href = 'dashboard.html';
    }
}

const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        const alertDiv = document.getElementById('loginAlert');
      
        if (password !== confirmPassword) {
            showAlert(alertDiv, 'Passwords do not match!', 'error');
            return;
        }
     
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        
        if (users.length === 0) {
            users.push({
                username: 'admin',
                email: 'admin@laikipia.ac.ke',
                password: 'admin123'
            });
            localStorage.setItem('users', JSON.stringify(users));
        }
        
        const user = users.find(u => u.username === username && u.password === password);
        
        if (user) {
      
            localStorage.setItem('currentUser', JSON.stringify({
                username: user.username,
                email: user.email
            }));
            
            showAlert(alertDiv, 'Login successful! Redirecting...', 'success');
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 1000);
        } else {
            showAlert(alertDiv, 'Invalid username or password!', 'error');
        }
    });
}

const registerForm = document.getElementById('registerForm');
if (registerForm) {
    registerForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const username = document.getElementById('regUsername').value.trim();
        const email = document.getElementById('regEmail').value.trim();
        const password = document.getElementById('regPassword').value;
        const confirmPassword = document.getElementById('regConfirmPassword').value;
        const alertDiv = document.getElementById('registerAlert');

        if (username.length < 3) {
            showAlert(alertDiv, 'Username must be at least 3 characters long!', 'error');
            return;
        }
        
        if (password.length < 6) {
            showAlert(alertDiv, 'Password must be at least 6 characters long!', 'error');
            return;
        }
        
        if (password !== confirmPassword) {
            showAlert(alertDiv, 'Passwords do not match!', 'error');
            return;
        }
     
        const users = JSON.parse(localStorage.getItem('users') || '[]');
      
        if (users.some(u => u.username === username)) {
            showAlert(alertDiv, 'Username already exists!', 'error');
            return;
        }
       
        if (users.some(u => u.email === email)) {
            showAlert(alertDiv, 'Email already registered!', 'error');
            return;
        }
    
        users.push({
            username: username,
            email: email,
            password: password
        });
        
        localStorage.setItem('users', JSON.stringify(users));
        
        showAlert(alertDiv, 'Registration successful! Redirecting to login...', 'success');
        
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 2000);
    });
}

function showAlert(element, message, type) {
    element.textContent = message;
    element.className = `alert alert-${type}`;
    element.style.display = 'block';
    
    setTimeout(() => {
        element.style.display = 'none';
    }, 5000);
}

function logout() {
    localStorage.removeItem('currentUser');
    window.location.href = 'index.html';
}

