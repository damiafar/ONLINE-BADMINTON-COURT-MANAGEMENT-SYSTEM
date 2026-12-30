// Initial Data
const timeSlots = [
  "09:00 AM - 10:00 AM",
  "10:00 AM - 11:00 AM",
  "11:00 AM - 12:00 PM",
  "12:00 PM - 01:00 PM",
  "01:00 PM - 02:00 PM",
  "02:00 PM - 03:00 PM",
  "03:00 PM - 04:00 PM",
  "04:00 PM - 05:00 PM",
  "05:00 PM - 06:00 PM",
  "06:00 PM - 07:00 PM",
  "BREAK",
  "08:00 PM - 09:00 PM",
  "09:00 PM - 10:00 PM",
  "10:00 PM - 11:00 PM",
  "11:00 PM - 12:00 AM"
];

let courts = [
  { id: 1, name: "Court 1", rate: 15, status: "Active" },
  { id: 2, name: "Court 2", rate: 15, status: "Active" },
  { id: 3, name: "Court 3", rate: 15, status: "Maintenance" },
  { id: 4, name: "Court 4", rate: 15, status: "Active" }
];

let equipment = [
  { id: 1, name: "Yonex Racket", price: 5.0, stock: 12 },
  { id: 2, name: "Shuttlecock Tube", price: 3.0, stock: 25 },
  { id: 3, name: "Overgrip Tape", price: 4.0, stock: 18 }
];

let bookings = [
  {
    id: "#AA1001",
    customer: "Ahmad Faiz",
    court: "Court 1",
    type: "Normal Booking",
    date: getToday(),
    slot: "08:00 PM - 09:00 PM",
    equipment: "2x Racket",
    total: 25.0,
    receipt: "receipt1.jpg",
    status: "Confirmed"
  },
  {
    id: "#AA1002",
    customer: "Danial Hakim",
    court: "Court 2",
    type: "Normal Booking",
    date: getToday(),
    slot: "09:00 PM - 10:00 PM",
    equipment: "None",
    total: 15.0,
    receipt: "receipt2.jpg",
    status: "Pending"
  },
  {
    id: "#AA1003",
    customer: "Siti Aisyah",
    court: "Court 1",
    type: "Normal Booking",
    date: getToday(),
    slot: "10:00 AM - 11:00 AM",
    equipment: "2x Racket",
    total: 25.0,
    receipt: "receipt3.png",
    status: "Pending"
  }
];

let draftBooking = null;
let currentUser = null;

function getToday() {
  return new Date().toISOString().split("T")[0];
}

// Page Navigation
function showPage(pageId) {
  document.querySelectorAll(".page").forEach((p) => p.classList.remove("active"));
  const target = document.getElementById(`page-${pageId}`);
  if (target) target.classList.add("active");

  if (pageId === "availability") renderAvailabilityTable();
  if (pageId === "my-bookings") renderMyBookings();
  if (pageId === "admin-dashboard") renderAdminDashboard();
  if (pageId === "admin-courts") renderAdminCourtsAndEquipment();
  if (pageId === "admin-bookings") renderAdminBookings();

  window.scrollTo({ top: 0, behavior: "smooth" });
}

// Populate Dropdowns on Load
function init() {
  const today = getToday();
  document.getElementById("availDate").value = today;
  document.getElementById("bookDate").value = today;

  const slotSelect = document.getElementById("bookSlot");
  timeSlots
    .filter((s) => s !== "BREAK")
    .forEach((slot) => {
      const opt = document.createElement("option");
      opt.value = slot;
      opt.textContent = slot;
      slotSelect.appendChild(opt);
    });

  renderAvailabilityTable();
  calculateTotal();
}

// Auth
function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById("loginEmail").value;
  const role = document.getElementById("loginRole").value;
  currentUser = { email, role };

  if (role === "admin") {
    document.getElementById("publicNav").classList.add("hidden");
    document.getElementById("adminNav").classList.remove("hidden");
    showPage("admin-dashboard");
  } else {
    document.getElementById("authLink").textContent = "Logged In";
    showPage("booking");
  }
}

function handleRegister(e) {
  e.preventDefault();
  const name = document.getElementById("regName").value;
  alert(`Account created for ${name}! You can now log in.`);
  e.target.reset();
}

function logout() {
  currentUser = null;
  document.getElementById("adminNav").classList.add("hidden");
  document.getElementById("publicNav").classList.remove("hidden");
  document.getElementById("authLink").textContent = "Login";
  showPage("home");
}

// Inquiry
function submitInquiry(e) {
  e.preventDefault();
  alert("Thank you! Your inquiry message has been sent to Dewan Badminton Aura Alam.");
  e.target.reset();
}

// Availability Table
function renderAvailabilityTable() {
  const selectedDate = document.getElementById("availDate").value;
  const tbody = document.getElementById("availabilityBody");
  tbody.innerHTML = "";

  timeSlots.forEach((slot) => {
    const tr = document.createElement("tr");
    if (slot === "BREAK") {
      tr.className = "break-row";
      tr.innerHTML = `<td colspan="5">Break: 7:00 PM – 8:00 PM (Hall Closed)</td>`;
      tbody.appendChild(tr);
      return;
    }

    let rowHtml = `<td><strong>${slot}</strong></td>`;
    courts.forEach((court) => {
      let status = "Available";
      let tagClass = "tag-available";

      if (court.status === "Maintenance") {
        status = "Maintenance";
        tagClass = "tag-maintenance";
      } else {
        const isBooked = bookings.some(
          (b) =>
            b.date === selectedDate &&
            b.slot === slot &&
            (b.court === court.name || b.court === "Full Hall") &&
            (b.status === "Confirmed" || b.status === "Pending")
        );
        if (isBooked) {
          status = "Booked";
          tagClass = "tag-booked";
        }
      }
      rowHtml += `<td><span class="tag ${tagClass}">${status}</span></td>`;
    });

    tr.innerHTML = rowHtml;
    tbody.appendChild(tr);
  });
}

// Booking & Pricing
function calculateTotal() {
  const type = document.querySelector('input[name="bookingType"]:checked').value;
  const basePrice = type === "Event (Full Hall)" ? 120 : 15;

  const r = parseInt(document.getElementById("qtyRacket").value) || 0;
  const s = parseInt(document.getElementById("qtyShuttle").value) || 0;
  const g = parseInt(document.getElementById("qtyGrip").value) || 0;

  const total = basePrice + r * 5 + s * 3 + g * 4;
  document.getElementById("estimatedTotal").textContent = `RM ${total.toFixed(2)}`;
  return total;
}

function proceedToPayment(e) {
  e.preventDefault();
  const type = document.querySelector('input[name="bookingType"]:checked').value;
  const court = document.getElementById("bookCourt").value;
  const date = document.getElementById("bookDate").value;
  const slot = document.getElementById("bookSlot").value;

  const r = parseInt(document.getElementById("qtyRacket").value) || 0;
  const s = parseInt(document.getElementById("qtyShuttle").value) || 0;
  const g = parseInt(document.getElementById("qtyGrip").value) || 0;

  const eqList = [];
  if (r > 0) eqList.push(`${r}x Racket`);
  if (s > 0) eqList.push(`${s}x Shuttlecock`);
  if (g > 0) eqList.push(`${g}x Grip`);

  const total = calculateTotal();

  draftBooking = {
    type,
    court: type === "Event (Full Hall)" ? "Full Hall" : court,
    date,
    slot,
    equipment: eqList.length ? eqList.join(", ") : "None",
    total
  };

  document.getElementById("paymentSummary").innerHTML = `
    <p><strong>Type:</strong> ${draftBooking.type}</p>
    <p><strong>Court:</strong> ${draftBooking.court}</p>
    <p><strong>Date & Time:</strong> ${draftBooking.date} | ${draftBooking.slot}</p>
    <p><strong>Equipment:</strong> ${draftBooking.equipment}</p>
    <hr style="margin:8px 0; border:0; border-top:1px solid #e2e8f0;" />
    <p><strong>Total Payable: RM ${draftBooking.total.toFixed(2)}</strong></p>
  `;

  showPage("payment");
}

function submitBooking(e) {
  e.preventDefault();
  if (!draftBooking) return;

  const customer = document.getElementById("payName").value;
  const fileInput = document.getElementById("payReceipt");
  const receiptName = fileInput.files[0] ? fileInput.files[0].name : "receipt.jpg";

  const newBooking = {
    id: `#AA${1000 + bookings.length + 1}`,
    customer,
    ...draftBooking,
    receipt: receiptName,
    status: "Pending"
  };

  bookings.unshift(newBooking);
  draftBooking = null;
  e.target.reset();
  alert(`Booking ${newBooking.id} submitted! Pending admin verification.`);
  showPage("my-bookings");
}

// My Bookings
function renderMyBookings() {
  const tbody = document.getElementById("myBookingsBody");
  tbody.innerHTML = bookings
    .map(
      (b) => `
      <tr>
        <td>${b.id}</td>
        <td>${b.court} (${b.type})</td>
        <td>${b.date}<br /><small>${b.slot}</small></td>
        <td>${b.equipment}</td>
        <td>RM ${b.total.toFixed(2)}</td>
        <td><span class="tag tag-${b.status.toLowerCase()}">${b.status}</span></td>
        <td>
          ${
            b.status !== "Cancelled" && b.status !== "Rejected"
              ? `<button class="btn btn-outline btn-sm" onclick="cancelBooking('${b.id}')">Cancel</button>`
              : "-"
          }
        </td>
      </tr>
    `
    )
    .join("");
}

function cancelBooking(id) {
  const b = bookings.find((x) => x.id === id);
  if (b && confirm(`Cancel booking ${id}?`)) {
    b.status = "Cancelled";
    renderMyBookings();
  }
}

// Admin Dashboard
function renderAdminDashboard() {
  const total = bookings.length;
  const pending = bookings.filter((b) => b.status === "Pending").length;
  const confirmed = bookings.filter((b) => b.status === "Confirmed");
  const sales = confirmed.reduce((sum, b) => sum + b.total, 0);

  document.getElementById("statTotalBookings").textContent = total;
  document.getElementById("statPending").textContent = pending;
  document.getElementById("statSales").textContent = `RM ${sales.toFixed(2)}`;

  const usageRate = Math.min(100, Math.round((confirmed.length / 16) * 100));
  document.getElementById("reportBody").innerHTML = `
    <tr>
      <td>Daily Summary (${getToday()})</td>
      <td>${confirmed.length} Slots</td>
      <td>${usageRate}%</td>
      <td>RM ${sales.toFixed(2)}</td>
    </tr>
  `;
}

// Admin Courts & Equipment
function renderAdminCourtsAndEquipment() {
  document.getElementById("adminCourtsBody").innerHTML = courts
    .map(
      (c) => `
      <tr>
        <td>${c.name}</td>
        <td>RM ${c.rate}</td>
        <td><span class="tag tag-${c.status.toLowerCase()}">${c.status}</span></td>
        <td>
          <button class="btn btn-outline btn-sm" onclick="toggleCourt(${c.id})">
            ${c.status === "Active" ? "Maintenance" : "Activate"}
          </button>
        </td>
      </tr>
    `
    )
    .join("");

  document.getElementById("adminEquipmentBody").innerHTML = equipment
    .map(
      (eq) => `
      <tr>
        <td>${eq.name}</td>
        <td>RM ${eq.price.toFixed(2)}</td>
        <td>${eq.stock}</td>
        <td>
          <button class="btn btn-outline btn-sm" onclick="adjustStock(${eq.id}, 5)">+5</button>
          <button class="btn btn-outline btn-sm" onclick="adjustStock(${eq.id}, -1)">-1</button>
        </td>
      </tr>
    `
    )
    .join("");
}

function toggleCourt(id) {
  const c = courts.find((x) => x.id === id);
  if (c) c.status = c.status === "Active" ? "Maintenance" : "Active";
  renderAdminCourtsAndEquipment();
}

function adjustStock(id, delta) {
  const eq = equipment.find((x) => x.id === id);
  if (eq) eq.stock = Math.max(0, eq.stock + delta);
  renderAdminCourtsAndEquipment();
}

// Admin Manage Bookings
function renderAdminBookings() {
  document.getElementById("adminBookingsBody").innerHTML = bookings
    .map(
      (b) => `
      <tr>
        <td>${b.id}</td>
        <td>${b.customer}</td>
        <td>${b.court}<br /><small>${b.slot}</small></td>
        <td>RM ${b.total.toFixed(2)}</td>
        <td><a href="#" onclick="alert('Previewing receipt: ${b.receipt}'); return false;">${b.receipt}</a></td>
        <td><span class="tag tag-${b.status.toLowerCase()}">${b.status}</span></td>
        <td>
          ${
            b.status === "Pending"
              ? `<button class="btn btn-primary btn-sm" onclick="decideBooking('${b.id}', 'Confirmed')">Approve</button>
                 <button class="btn btn-danger btn-sm" style="color:#fff" onclick="decideBooking('${b.id}', 'Rejected')">Reject</button>`
              : "-"
          }
        </td>
      </tr>
    `
    )
    .join("");
}

function decideBooking(id, status) {
  const b = bookings.find((x) => x.id === id);
  if (b) b.status = status;
  renderAdminBookings();
  renderAdminDashboard();
}

init();