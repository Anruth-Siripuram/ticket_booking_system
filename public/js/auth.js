// LOGIN
function login() {
    fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            email: document.getElementById("email").value,
            password: document.getElementById("password").value
        })
    })
    .then(res => res.json())
    .then(data => {
        // BUG FIX: was crashing when server returned plain text error
        if (data.error) {
            alert("Login failed: " + data.error);
            return;
        }
        localStorage.setItem("user", JSON.stringify(data));
        window.location = data.role === 'admin' ? "admin.html" : "home.html";
    })
    .catch(() => alert("Server error. Please try again."));
}

// REGISTER
function register() {
    fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            name: document.getElementById("name").value,
            email: document.getElementById("email").value,
            password: document.getElementById("password").value,
            department: document.getElementById("dept").value
        })
    })
    .then(res => res.json())
    .then(data => {
        if (data.error) { alert("Error: " + data.error); return; }
        alert("Registered successfully!");
        window.location = "login.html";
    })
    .catch(() => alert("Registration failed. Please try again."));
}

// LOGOUT
function logout() {
    localStorage.removeItem("user");
    window.location = "login.html";
}

// NAVIGATION HELPERS
function goLogin()    { window.location = "login.html"; }
function goRegister() { window.location = "register.html"; }
function goHome()     { window.location = "home.html"; }
function goBookings() { window.location = "bookings.html"; }
function goAdmin()    { window.location = "admin.html"; }
