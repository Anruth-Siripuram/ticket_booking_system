let allEvents = [];

// BUG FIX: view() was defined INSIDE loadEvents() so it wasn't globally accessible
function viewEvent(id) {
    window.location = "event.html?id=" + id;
}

function render(data) {
    const container = document.getElementById("events");
    if (!data.length) {
        container.innerHTML = "<p style='text-align:center;opacity:0.6'>No events available.</p>";
        return;
    }
    container.innerHTML = data.map(e => `
        <div class="card">
            <h3>${e.name}</h3>
            <p>${e.description}</p>
            <p>📍 ${e.venue}</p>
            <p>📅 ${new Date(e.date_time).toLocaleString()}</p>
            <p>💰 ₹${e.price} &nbsp;|&nbsp; ✅ ${e.available_tickets} left</p>
            <button onclick="viewEvent(${e.id})">View & Book</button>
        </div>
    `).join('');
}

function loadEvents() {
    fetch('/api/events')
        .then(r => r.json())
        .then(data => {
            allEvents = data;
            render(data);
        })
        .catch(() => {
            document.getElementById("events").innerHTML = "<p>Error loading events.</p>";
        });
}

// BUG FIX: guard against search element not existing on this page
const searchEl = document.getElementById("search");
if (searchEl) {
    searchEl.oninput = (e) => {
        const val = e.target.value.toLowerCase();
        render(allEvents.filter(ev => ev.name.toLowerCase().includes(val)));
    };
}

document.addEventListener("DOMContentLoaded", loadEvents);
