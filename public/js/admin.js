// Admin Guard
const adminUser = JSON.parse(localStorage.getItem("user"));
if (!adminUser || adminUser.role !== 'admin') {
    window.location = "login.html";
}

// EVENTS
function loadEvents() {
    fetch('/api/admin/events')
        .then(r => r.json())
        .then(data => {
            const container = document.getElementById("events");
            if (!data.length) {
                container.innerHTML = "<p style='opacity:0.6'>No events yet.</p>";
                return;
            }
            container.innerHTML = data.map(e => `
                <div class="card">
                    <h3>${e.name}</h3>
                    <p>${e.description}</p>
                    <p>📍 ${e.venue} | 📅 ${new Date(e.date_time).toLocaleString()}</p>
                    <p>💰 ₹${e.price} | ✅ ${e.available_tickets}/${e.total_tickets}</p>
                    <button class="danger" onclick="deleteEvent(${e.id})">🗑 Delete</button>
                </div>
            `).join('');
        });
}

function addEvent() {
    const data = {
        name: document.getElementById("name").value.trim(),
        description: document.getElementById("desc").value.trim(),
        date_time: document.getElementById("date").value,
        venue: document.getElementById("venue").value.trim(),
        price: parseFloat(document.getElementById("price").value),
        total: parseInt(document.getElementById("tickets").value)
    };

    if (!data.name || !data.description || !data.date_time || !data.venue || !data.price || !data.total) {
        alert("Please fill all fields"); return;
    }

    fetch('/api/admin/event', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    })
    .then(r => r.json())
    .then(msg => {
        alert(msg.message || msg.error);
        loadEvents();
    });
}

function deleteEvent(id) {
    if (!confirm("Delete event?")) return;
    fetch('/api/admin/event/' + id, { method: 'DELETE' })
        .then(() => loadEvents());
}

// CANCELLATIONS
function loadCancellations() {
    fetch('/api/admin/cancellations')
        .then(r => r.json())
        .then(data => {
            const container = document.getElementById("cancellations");

            if (!data.length) {
                container.innerHTML = "<p>No cancellations</p>";
                return;
            }

            container.innerHTML = data.map(c => `
                <div class="card">
                    <h3>${c.name}</h3>
                    <p>👤 ${c.user_name}</p>
                    <p>🎫 ${c.tickets}</p>
                    <button onclick="approve(${c.id})">Approve</button>
                </div>
            `).join('');
        });
}

function approve(id) {
    fetch('/api/admin/approve/' + id, { method: 'POST' })
        .then(() => {
            loadCancellations();
            loadEvents();
        });
}

// ✅ NEW: BOOKINGS
function loadBookings() {
    fetch('/api/admin/bookings')
        .then(r => r.json())
        .then(data => {
            const container = document.getElementById("bookings");

            if (!data.length) {
                container.innerHTML = "<p>No bookings</p>";
                return;
            }

            container.innerHTML = data.map(b => `
                <div class="card">
                    <h3>${b.event_name}</h3>
                    <p>User ID: ${b.user_id}</p>
                    <p>Tickets: ${b.tickets}</p>
                    <p>Amount: ₹${b.total_amount}</p>
                    <p>Status: ${b.status}</p>
                </div>
            `).join('');
        });
}

// ✅ NEW: TOTAL REVENUE
function loadTotalRevenue() {
    fetch('/api/admin/revenue/total')
        .then(r => r.json())
        .then(data => {
            document.getElementById("totalRevenue").innerText = data.total_revenue || 0;
        });
}

// ✅ NEW: EVENT REVENUE
function loadEventRevenue() {
    fetch('/api/admin/revenue/event')
        .then(r => r.json())
        .then(data => {
            const container = document.getElementById("eventRevenue");

            if (!data.length) {
                container.innerHTML = "<p>No revenue data</p>";
                return;
            }

            container.innerHTML = data.map(e => `
                <div class="card">
                    <h3>${e.name}</h3>
                    <p>Revenue: ₹${e.revenue}</p>
                </div>
            `).join('');
        });
}

// INIT
document.addEventListener("DOMContentLoaded", () => {
    loadEvents();
    loadCancellations();
    loadBookings();
    loadTotalRevenue();
    loadEventRevenue();

    setInterval(() => {
        loadEvents();
        loadCancellations();
        loadBookings();
        loadTotalRevenue();
        loadEventRevenue();
    }, 5000);
});