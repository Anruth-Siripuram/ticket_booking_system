let eventData;
const id = new URLSearchParams(location.search).get("id");

// BUG FIX: was using bare element IDs like title, desc etc. without getElementById
function loadEvent() {
    if (!id) { alert("No event selected."); goHome(); return; }

    fetch('/api/events/' + id)
        .then(r => r.json())
        .then(e => {
            if (e.error) { alert("Event not found"); goHome(); return; }
            eventData = e;

            document.getElementById("title").innerText = e.name;
            document.getElementById("desc").innerText = e.description;
            document.getElementById("venue").innerText = "📍 " + e.venue;
            document.getElementById("date").innerText = "📅 " + new Date(e.date_time).toLocaleString();
            document.getElementById("price").innerText = e.price;
            document.getElementById("total").innerText = e.total_tickets;
            document.getElementById("available").innerText = e.available_tickets;
        })
        .catch(() => alert("Failed to load event"));
}

document.getElementById("tickets").oninput = () => {
    const qty = parseInt(document.getElementById("tickets").value) || 0;
    document.getElementById("totalAmount").innerText = eventData ? (qty * eventData.price).toFixed(2) : 0;
};

function book() {
    const user = JSON.parse(localStorage.getItem("user"));
    if (!user) { alert("Please login first"); window.location = "login.html"; return; }

    const qty = parseInt(document.getElementById("tickets").value);
    if (!qty || qty <= 0) { alert("Enter a valid number of tickets"); return; }

    fetch('/api/bookings/book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: user.id, event_id: id, tickets: qty })
    })
    .then(r => r.json())
    .then(d => {
        if (d.error) { alert("Error: " + d.error); return; }
        alert("✅ Booked! Your Ticket ID: " + d.ticket + "\nTotal Paid: ₹" + d.total);
        loadEvent(); // refresh availability
        document.getElementById("tickets").value = '';
        document.getElementById("totalAmount").innerText = 0;
    })
    .catch(() => alert("Booking failed. Please try again."));
}

loadEvent();
