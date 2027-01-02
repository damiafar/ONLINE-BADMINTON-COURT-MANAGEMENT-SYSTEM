const TIME_SLOTS = [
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

function getBookedSlots(startSlot, duration) {
  const validSlots = TIME_SLOTS.filter(s => s !== "BREAK");
  const startIdx = validSlots.indexOf(startSlot);
  if (startIdx === -1) return [startSlot];
  return validSlots.slice(startIdx, startIdx + duration);
}

function getSlotDisplay(startSlot, duration) {
  const slots = getBookedSlots(startSlot, duration);
  if (!slots.length) return startSlot;
  const startTime = slots[0].split(" - ")[0];
  const endTime = slots[slots.length - 1].split(" - ")[1];
  return `${startTime} - ${endTime}`;
}

function getToday() {
  return new Date().toISOString().split("T")[0];
}

let state = {
  currentUser: null,
  pendingBooking: null,
  users: [
    { id: "U1", name: "Danial Hakim", email: "danial@email.com", phone: "0139824410", password: "12345678", role: "Customer" },
    { id: "U2", name: "Muhamad Hafiz", email: "admin@auraalam.com", phone: "0191234567", password: "admin123", role: "Admin" }
  ],
  courts: [
    { id: "C1", name: "Court 1", rate: 15, eventRate: 13, status: "Active" },
    { id: "C2", name: "Court 2", rate: 15, eventRate: 13, status: "Active" },
    { id: "C3", name: "Court 3", rate: 15, eventRate: 13, status: "Maintenance" },
    { id: "C4", name: "Court 4", rate: 15, eventRate: 13, status: "Active" }
  ],
  equipment: [
    { id: "E1", name: "Yonex Racket (Rent)", price: 5.00, stock: 12 },
    { id: "E2", name: "Shuttlecock Tube (Buy)", price: 3.00, stock: 25 },
    { id: "E3", name: "Overgrip Tape (Buy)", price: 4.00, stock: 18 }
  ],
  bookings: [
    {
      id: "#AA1001", customerId: "U1", customer: "Danial Hakim", court: "Court 1", type: "Normal",
      date: getToday(), slot: "08:00 PM - 09:00 PM", slots: ["08:00 PM - 09:00 PM"], duration: 1,
      equipmentText: "2x Yonex Racket (Rent)", eqQty: { E1: 2 },
      courtFee: 15, eqFee: 10, total: 25,
      method: "QR Code Transfer", receipt: "receipt1.pdf", receiptUrl: "", status: "Confirmed", rejectReason: "", penaltyFee: 0
    },
    {
      id: "#AA1002", customerId: "U1", customer: "Danial Hakim", court: "Court 2", type: "Normal",
      date: getToday(), slot: "09:00 PM - 10:00 PM", slots: ["09:00 PM - 10:00 PM"], duration: 1,
      equipmentText: "None", eqQty: {},
      courtFee: 15, eqFee: 0, total: 15,
      method: "QR Code Transfer", receipt: "receipt2.pdf", receiptUrl: "", status: "Pending", rejectReason: "", penaltyFee: 0
    }
  ]
};

let chartInstance = null;

function saveState() {
  localStorage.setItem("auraAlamSAD", JSON.stringify(state));
}

function loadState() {
  const saved = localStorage.getItem("auraAlamSAD");
  if (saved) state = JSON.parse(saved);
}

function getEventRate() {
  return state.courts[0]?.eventRate || 13;
}

function init() {
  loadState();
  const today = getToday();
  const availDateEl = document.getElementById("avail-date");
  const bookDateEl = document.getElementById("book-date");

  availDateEl.value = today;
  availDateEl.min = today;
  bookDateEl.value = today;
  bookDateEl.min = today;

  populateSlots();
  renderNav();
  renderAvailability();
  renderEquipmentInputs();
  toggleBookingType();
  calculatePreview();
}

function renderNav() {
  const nav = document.getElementById("nav-bar");
  if (!state.currentUser) {
    nav.innerHTML = `
      <a href="#" onclick="showPage('home'); return false;">Home</a>
      <a href="#" onclick="showPage('availability'); return false;">Courts</a>
      <a href="#" onclick="showPage('login'); return false;" class="btn-nav">Login / Register</a>
    `;
  } else if (state.currentUser.role === "Admin") {
    nav.innerHTML = `
      <a href="#" onclick="showPage('admin-dashboard'); return false;">Dashboard &amp; Reports</a>
      <a href="#" onclick="showPage('manage-data'); return false;">Master Data</a>
      <a href="#" onclick="showPage('manage-bookings'); return false;">Manage Bookings</a>
      <a href="#" onclick="showPage('profile'); return false;">View &amp; Update Profile</a>
      <a href="#" onclick="logout(); return false;" class="btn-nav btn-danger">Logout</a>
    `;
  } else {
    nav.innerHTML = `
      <a href="#" onclick="showPage('home'); return false;">Home</a>
      <a href="#" onclick="showPage('availability'); return false;">Courts</a>
      <a href="#" onclick="showPage('booking'); return false;">Booking</a>
      <a href="#" onclick="showPage('my-bookings'); return false;">My Bookings</a>
      <a href="#" onclick="showPage('profile'); return false;">View &amp; Update Profile</a>
      <a href="#" onclick="logout(); return false;" class="btn-nav btn-danger">Logout</a>
    `;
  }
}

function showPage(id) {
  document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
  document.getElementById(`page-${id}`).classList.add("active");
  if (id === "availability") renderAvailability();
  if (id === "booking") {
    renderEquipmentInputs();
    toggleBookingType();
  }
  if (id === "my-bookings") renderMyBookings();
  if (id === "admin-dashboard") renderAdminDashboard();
  if (id === "manage-data") renderManageData();
  if (id === "manage-bookings") renderAdminBookings();
  if (id === "profile") loadProfileForm();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function handleBookNow() {
  if (!state.currentUser) {
    alert("Please log in first to make a booking.");
    return showPage("login");
  }
  showPage(state.currentUser.role === "Admin" ? "admin-dashboard" : "booking");
}

function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById("login-email").value.trim();
  const pass = document.getElementById("login-password").value;
  const role = document.getElementById("login-role").value;
  const user = state.users.find(u => u.email === email && u.password === pass && u.role === role);
  if (!user) return alert("Invalid credentials or role!");
  state.currentUser = user;
  saveState();
  renderNav();
  showPage(user.role === "Admin" ? "admin-dashboard" : "availability");
}

function handleRegister(e) {
  e.preventDefault();
  const name = document.getElementById("reg-name").value.trim();
  const email = document.getElementById("reg-email").value.trim();
  const phone = document.getElementById("reg-phone").value.trim();
  const pass = document.getElementById("reg-password").value;
  const confirm = document.getElementById("reg-confirm").value;
  if (!name || !email || !phone || pass.length < 8 || pass !== confirm) {
    return alert("Please complete all fields correctly (password min 8 chars and matching).");
  }
  if (state.users.some(u => u.email === email)) return alert("Email already exists!");
  state.users.push({ id: "U" + Date.now(), name, email, phone, password: pass, role: "Customer" });
  saveState();
  alert("Account registered successfully! You may now log in.");
  e.target.reset();
}

function logout() {
  state.currentUser = null;
  saveState();
  renderNav();
  showPage("home");
}

function populateSlots() {
  const sel = document.getElementById("book-slot");
  sel.innerHTML = TIME_SLOTS.filter(s => s !== "BREAK").map(s => `<option value="${s}">${s}</option>`).join("");
}

function renderAvailability() {
  const dateEl = document.getElementById("avail-date");
  if (dateEl.value < getToday()) {
    dateEl.value = getToday();
  }
  const date = dateEl.value;
  const tbody = document.getElementById("availability-tbody");
  tbody.innerHTML = "";
  TIME_SLOTS.forEach(slot => {
    if (slot === "BREAK") {
      tbody.innerHTML += `<tr class="break-row"><td colspan="5">Break: 7:00 PM - 8:00 PM (Hall Closed)</td></tr>`;
      return;
    }
    let row = `<tr><td><strong>${slot}</strong></td>`;
    state.courts.slice(0, 4).forEach(c => {
      if (c.status === "Maintenance") {
        row += `<td><span class="tag tag-maintenance">Maintenance</span></td>`;
      } else {
        const booked = state.bookings.some(b => {
          if (b.date !== date || b.status === "Cancelled" || b.status === "Rejected") return false;
          if (!(b.court === c.name || b.court === "Full Hall")) return false;
          const bSlots = b.slots || getBookedSlots(b.slot, b.duration || 1);
          return bSlots.includes(slot);
        });
        row += booked
          ? `<td><span class="tag tag-booked">Booked</span></td>`
          : `<td><span class="tag tag-available">Available</span></td>`;
      }
    });
    row += `</tr>`;
    tbody.innerHTML += row;
  });
}

function renderEquipmentInputs() {
  const wrap = document.getElementById("equipment-inputs");
  wrap.innerHTML = state.equipment.map(e => `
    <div class="addon-row">
      <span>${e.name} (RM ${e.price.toFixed(2)}) — Stock: ${e.stock}</span>
      <input type="number" min="0" max="${e.stock}" value="0" id="qty-${e.id}" onchange="calculatePreview()" />
    </div>
  `).join("");
}

function toggleBookingType() {
  const type = document.querySelector("input[name='booking-type']:checked").value;
  const courtSel = document.getElementById("book-court");
  if (type === "Event") {
    courtSel.innerHTML = `<option value="Full Hall">Full Hall (Courts 1–4)</option>`;
    courtSel.value = "Full Hall";
    courtSel.disabled = true;
  } else {
    courtSel.innerHTML = state.courts
      .map(c => `<option value="${c.name}">${c.name}${c.status === "Maintenance" ? " (Maintenance)" : ""}</option>`)
      .join("");
    courtSel.disabled = false;
  }
  calculatePreview();
}

function calculatePreview() {
  const type = document.querySelector("input[name='booking-type']:checked").value;
  const courtName = document.getElementById("book-court").value;
  const duration = parseInt(document.getElementById("book-duration").value) || 1;
  const courtObj = state.courts.find(c => c.name === courtName);

  const courtFee = type === "Event"
    ? getEventRate() * state.courts.length * duration
    : (courtObj ? courtObj.rate : 15) * duration;

  let eqFee = 0;
  state.equipment.forEach(e => {
    const q = parseInt(document.getElementById(`qty-${e.id}`)?.value) || 0;
    eqFee += q * e.price;
  });
  document.getElementById("preview-total").innerText = (courtFee + eqFee).toFixed(2);
}

function proceedToPayment() {
  if (!state.currentUser) {
    alert("Please log in first.");
    return showPage("login");
  }
  const type = document.querySelector("input[name='booking-type']:checked").value;
  const court = document.getElementById("book-court").value;
  const date = document.getElementById("book-date").value;
  const startSlot = document.getElementById("book-slot").value;
  const duration = parseInt(document.getElementById("book-duration").value) || 1;

  if (date < getToday()) {
    return alert("Sorry, you cannot book a past date.");
  }

  const courtObj = state.courts.find(c => c.name === court);
  if (courtObj && courtObj.status === "Maintenance") {
    return alert(`Sorry, ${court} is currently under Maintenance.`);
  }

  // Semak julat slot berturutan & waktu rehat 7-8 PM
  const startIdx = TIME_SLOTS.indexOf(startSlot);
  const rawSlice = TIME_SLOTS.slice(startIdx, startIdx + duration);
  if (rawSlice.length < duration || rawSlice.includes("BREAK")) {
    return alert("Selected duration extends past operating hours or overlaps the 7:00 PM - 8:00 PM break.");
  }

  const slotList = getBookedSlots(startSlot, duration);
  const displaySlot = getSlotDisplay(startSlot, duration);

  // Semak kalau mana-mana slot dalam tempoh tu dah ditempah
  const alreadyBooked = state.bookings.some(b => {
    if (b.date !== date || b.status === "Cancelled" || b.status === "Rejected") return false;
    if (!(b.court === court || b.court === "Full Hall" || court === "Full Hall")) return false;
    const bSlots = b.slots || getBookedSlots(b.slot, b.duration || 1);
    return slotList.some(s => bSlots.includes(s));
  });

  if (alreadyBooked) {
    return alert(`Sorry, ${court} is already booked during ${displaySlot} on ${date}.`);
  }

  const courtFee = type === "Event"
    ? getEventRate() * state.courts.length * duration
    : (courtObj ? courtObj.rate : 15) * duration;

  let eqList = [];
  let eqQty = {};
  let eqFee = 0;

  for (const e of state.equipment) {
    const q = parseInt(document.getElementById(`qty-${e.id}`)?.value) || 0;
    if (q > e.stock) return alert(`Sorry, only ${e.stock} ${e.name} left in stock.`);
    if (q > 0) {
      eqList.push(`${q}x ${e.name}`);
      eqQty[e.id] = q;
      eqFee += q * e.price;
    }
  }

  state.pendingBooking = {
    id: "#AA" + (1001 + state.bookings.length),
    customerId: state.currentUser.id,
    customer: state.currentUser.name,
    court, type, date,
    slot: displaySlot,
    slots: slotList,
    duration,
    equipmentText: eqList.length ? eqList.join(", ") : "None",
    eqQty, courtFee, eqFee, total: courtFee + eqFee
  };

  document.getElementById("payment-summary").innerHTML = `
    <p><strong>${court} (${type}, ${duration} hr):</strong> RM ${courtFee.toFixed(2)}</p>
    <p><strong>Date &amp; Time:</strong> ${date} | ${displaySlot}</p>
    <p><strong>Equipment (${state.pendingBooking.equipmentText}):</strong> RM ${eqFee.toFixed(2)}</p>
    <hr class="summary-divider" />
    <p><strong>Total Payable:</strong> RM ${state.pendingBooking.total.toFixed(2)}</p>
  `;
  document.getElementById("pay-name").value = state.currentUser.name;
  toggleReceiptUpload();
  showPage("payment");
}

function toggleReceiptUpload() {
  const m = document.getElementById("pay-method").value;
  const isQR = m === "QR Code Transfer";
  document.getElementById("receipt-upload-wrap").classList.toggle("hidden", !isQR);

  const qrBox = document.getElementById("qr-display-box");
  if (qrBox) {
    qrBox.innerHTML = isQR
      ? `<i class="fa-solid fa-qrcode fa-4x" style="margin-bottom: 10px;"></i>
         <p><strong>DuitNow QR Transfer</strong><br />Dewan Badminton Aura Alam</p>`
      : `<i class="fa-solid fa-money-bill-wave fa-4x" style="margin-bottom: 10px; color: var(--primary);"></i>
         <p><strong>Cash (Pay at Counter)</strong><br />No receipt upload required. Please pay at the counter upon arrival.</p>`;
  }
}

function submitBooking() {
  if (!state.pendingBooking) return;
  const method = document.getElementById("pay-method").value;
  const fileInput = document.getElementById("pay-receipt");
  let receiptName = "On-site Cash";
  let receiptUrl = "";

  if (method === "QR Code Transfer") {
    if (!fileInput.files.length) return alert("Please upload your QR payment receipt.");
    receiptName = fileInput.files[0].name;
    receiptUrl = URL.createObjectURL(fileInput.files[0]);
  }

  state.bookings.unshift({
    ...state.pendingBooking,
    method,
    receipt: receiptName,
    receiptUrl: receiptUrl,
    status: method === "On-site Cash" ? "Pending Cash" : "Pending",
    rejectReason: "",
    penaltyFee: 0
  });
  state.pendingBooking = null;
  saveState();
  alert("Booking submitted! Status is Pending verification.");
  showPage("my-bookings");
}

function renderMyBookings() {
  const tbody = document.getElementById("my-bookings-tbody");
  const list = state.bookings.filter(b => b.customerId === state.currentUser?.id);
  tbody.innerHTML = list.map(b => `
    <tr>
      <td>${b.id}</td>
      <td>${b.court} (${b.type})</td>
      <td>${b.date}<br/><small>${b.slot}</small></td>
      <td>${b.equipmentText}</td>
      <td>
        RM ${b.total.toFixed(2)}
        ${b.status === "Cancelled" && b.penaltyFee > 0 ? `<br/><small class="refund-note">Penalty (50% Deposit): RM ${b.penaltyFee.toFixed(2)}</small>` : ""}
      </td>
      <td>
        <span class="tag tag-${b.status.toLowerCase().includes("pending") ? "pending" : b.status.toLowerCase()}">${b.status}</span>
        ${b.status === "Rejected" && b.rejectReason ? `<br/><small class="refund-note">Reason: ${b.rejectReason}</small>` : ""}
      </td>
      <td>${b.status !== "Cancelled" && b.status !== "Rejected" ? `<button class="btn btn-outline btn-sm" onclick="cancelBooking('${b.id}')">Cancel</button>` : "-"}</td>
    </tr>
  `).join("") || `<tr><td colspan="7" class="empty-cell">No bookings found.</td></tr>`;
}

function cancelBooking(id) {
  const b = state.bookings.find(x => x.id === id);
  if (!b) return;

  const diffDays = (new Date(b.date) - new Date()) / (1000 * 60 * 60 * 24);
  let penaltyFee = 0;

  if (diffDays < 1) {
    const hasReplacement = confirm(
      `Less than 1-day advance notice for booking ${id}.\n\n` +
      `Do you have a replacement buyer?\n\n` +
      `• OK = Yes (No penalty)\n` +
      `• Cancel = No (50% deposit penalty applies)`
    );

    if (hasReplacement) {
      if (!confirm(`Confirm cancellation of ${id} with replacement buyer (no penalty)?`)) return;
      penaltyFee = 0;
    } else {
      penaltyFee = b.courtFee * 0.5;
      if (!confirm(
        `Confirm cancellation of ${id} without replacement buyer?\n\n` +
        `50% Deposit Penalty Required: RM ${penaltyFee.toFixed(2)}`
      )) return;
    }
  } else {
    if (!confirm(`Cancel booking ${id} (1+ day advance notice — no penalty)?`)) return;
  }

  if (b.status === "Confirmed" && b.eqQty) {
    state.equipment.forEach(e => {
      if (b.eqQty[e.id]) e.stock += b.eqQty[e.id];
    });
  }

  b.status = "Cancelled";
  b.penaltyFee = penaltyFee;
  saveState();
  renderEquipmentInputs();
  renderMyBookings();
}

function renderAdminDashboard() {
  const monthFilter = document.getElementById("report-month").value;
  const filtered = monthFilter === "All"
    ? state.bookings
    : state.bookings.filter(b => b.date.split("-")[1] === monthFilter);

  const confirmed = filtered.filter(b => b.status === "Confirmed");
  const pending = filtered.filter(b => b.status.includes("Pending"));
  const courtIncome = confirmed.reduce((s, b) => s + b.courtFee, 0);
  const eqIncome = confirmed.reduce((s, b) => s + b.eqFee, 0);
  const totalSales = courtIncome + eqIncome;

  document.getElementById("kpi-total").innerText = filtered.length;
  document.getElementById("kpi-pending").innerText = pending.length;
  document.getElementById("kpi-sales").innerText = `RM ${totalSales.toFixed(2)}`;

  const usageRate = Math.min(100, Math.round((confirmed.length / 16) * 100));
  document.getElementById("report-tbody").innerHTML = `
    <tr>
      <td>${monthFilter === "All" ? "Monthly Summary (All)" : "Month " + monthFilter}</td>
      <td>${confirmed.length} Slots</td>
      <td>RM ${courtIncome.toFixed(2)}</td>
      <td>RM ${eqIncome.toFixed(2)}</td>
      <td>${usageRate}%</td>
      <td><strong>RM ${totalSales.toFixed(2)}</strong></td>
    </tr>
  `;

  const ctx = document.getElementById("salesChart").getContext("2d");
  if (chartInstance) chartInstance.destroy();
  chartInstance = new Chart(ctx, {
    type: "bar",
    data: {
      labels: ["Court Income (RM)", "Equipment Sales (RM)", "Total Revenue (RM)"],
      datasets: [{
        label: "Amount (RM)",
        data: [courtIncome, eqIncome, totalSales],
        backgroundColor: ["#1d4ed8", "#0f766e", "#1e293b"]
      }]
    }
  });
}

function renderManageData() {
  document.getElementById("courts-tbody").innerHTML = state.courts.map((c, i) => `
    <tr>
      <td>${c.name}</td>
      <td>RM ${c.rate}<br/><small>Event: RM ${c.eventRate || 13}</small></td>
      <td><span class="tag tag-${c.status.toLowerCase()}">${c.status}</span></td>
      <td>
        <button class="btn btn-outline btn-sm" onclick="editCourtRate(${i})">Edit</button>
        <button class="btn btn-outline btn-sm" onclick="toggleCourtStatus(${i})">${c.status === "Active" ? "Maintenance" : "Activate"}</button>
        <button class="btn btn-danger btn-sm btn-reject-text" onclick="deleteCourt(${i})">Delete</button>
      </td>
    </tr>
  `).join("");

  document.getElementById("equipment-tbody").innerHTML = state.equipment.map((e, i) => `
    <tr>
      <td>${e.name}</td>
      <td>RM ${e.price.toFixed(2)}</td>
      <td>${e.stock}</td>
      <td>
        <button class="btn btn-outline btn-sm" onclick="adjustStock(${i}, 5)">+5</button>
        <button class="btn btn-outline btn-sm" onclick="adjustStock(${i}, -1)">-1</button>
        <button class="btn btn-danger btn-sm btn-reject-text" onclick="deleteEquipment(${i})">Delete</button>
      </td>
    </tr>
  `).join("");
}

function addCourt() {
  const name = prompt("Enter new court name (e.g., Court 5):");
  if (!name || name.trim() === "") return;
  const rate = parseFloat(prompt("Enter normal hourly rate (RM):", "15"));
  const eventRate = parseFloat(prompt("Enter event hourly rate per court (RM):", "13"));
  if (isNaN(rate) || rate <= 0 || isNaN(eventRate) || eventRate <= 0) return;

  state.courts.push({ id: "C" + Date.now(), name: name.trim(), rate, eventRate, status: "Active" });
  saveState();
  renderManageData();
  renderAvailability();
  toggleBookingType();
}

function editCourtRate(i) {
  const c = state.courts[i];
  const newRate = parseFloat(prompt(`Enter new hourly rate for ${c.name} (RM):`, c.rate));
  if (isNaN(newRate) || newRate <= 0) return;
  const newEventRate = parseFloat(prompt(`Enter new event hourly rate for ${c.name} (RM):`, c.eventRate || 13));
  if (isNaN(newEventRate) || newEventRate <= 0) return;

  c.rate = newRate;
  c.eventRate = newEventRate;
  saveState();
  renderManageData();
  calculatePreview();
}

function deleteCourt(i) {
  if (!confirm(`Delete ${state.courts[i].name}?`)) return;
  state.courts.splice(i, 1);
  saveState();
  renderManageData();
  renderAvailability();
  toggleBookingType();
}

function toggleCourtStatus(i) {
  state.courts[i].status = state.courts[i].status === "Active" ? "Maintenance" : "Active";
  saveState();
  renderManageData();
  renderAvailability();
}

function addEquipment() {
  const name = prompt("Enter equipment name:");
  const price = parseFloat(prompt("Enter price (RM):", "5"));
  const stock = parseInt(prompt("Enter initial stock:", "10"));
  if (!name || isNaN(price) || isNaN(stock)) return;
  state.equipment.push({ id: "E" + Date.now(), name, price, stock });
  saveState(); renderManageData(); renderEquipmentInputs();
}

function adjustStock(i, delta) {
  state.equipment[i].stock = Math.max(0, state.equipment[i].stock + delta);
  saveState(); renderManageData(); renderEquipmentInputs();
}

function deleteEquipment(i) {
  if (!confirm("Delete this item?")) return;
  state.equipment.splice(i, 1); saveState(); renderManageData(); renderEquipmentInputs();
}

function renderAdminBookings() {
  document.getElementById("admin-bookings-tbody").innerHTML = state.bookings.map((b, i) => {
    const isPending = b.status.toLowerCase().includes("pending");
    const receiptLink = b.receipt && b.receipt !== "On-site Cash"
      ? `<a href="${b.receiptUrl || b.receipt}" target="_blank" style="color:var(--primary); text-decoration:underline;">${b.receipt}</a>`
      : b.receipt;

    return `
      <tr>
        <td>${b.id}</td>
        <td>${b.customer}</td>
        <td>${b.court}<br/><small>${b.date} | ${b.slot}</small></td>
        <td>RM ${b.total.toFixed(2)}</td>
        <td>${receiptLink}</td>
        <td>
          <span class="tag tag-${isPending ? "pending" : b.status.toLowerCase()}">${b.status}</span>
          ${b.status === "Rejected" && b.rejectReason ? `<br/><small class="refund-note">Reason: ${b.rejectReason}</small>` : ""}
        </td>
        <td>
          <button class="btn btn-outline btn-sm" onclick="editBooking(${i})">Edit</button>
          ${isPending ? `
            <button class="btn btn-primary btn-sm" onclick="decideBooking(${i}, 'Confirmed')">Approve</button>
            <button class="btn btn-danger btn-sm btn-reject-text" onclick="decideBooking(${i}, 'Rejected')">Reject</button>
          ` : `<small style="color:var(--muted);">Done</small>`}
        </td>
      </tr>
    `;
  }).join("");
}

function editBooking(i) {
  const b = state.bookings[i];
  const newDate = prompt(`Enter new date for ${b.id} (YYYY-MM-DD):`, b.date);
  if (!newDate || newDate.trim() === "") return;
  const newSlot = prompt(`Enter new time slot for ${b.id}:`, b.slot);
  if (!newSlot || newSlot.trim() === "") return;

  b.date = newDate.trim();
  b.slot = newSlot.trim();
  b.slots = getBookedSlots(b.slot, b.duration || 1);
  saveState();
  renderAdminBookings();
  renderAvailability();
}


function decideBooking(i, status) {
  const b = state.bookings[i];
  if (status === "Rejected") {
    const reason = prompt("Please enter the reason for rejection:");
    if (reason === null || reason.trim() === "") {
      return alert("Rejection cancelled: Reason is required.");
    }
    b.rejectReason = reason.trim();
  }

  if (status === "Confirmed" && b.eqQty) {
    state.equipment.forEach(e => {
      const q = b.eqQty[e.id] || 0;
      if (q > 0) e.stock = Math.max(0, e.stock - q);
    });
    renderEquipmentInputs();
  }

  b.status = status;
  saveState();
  renderAdminBookings();
}

function loadProfileForm() {
  if (!state.currentUser) return;
  document.getElementById("prof-name").value = state.currentUser.name;
  document.getElementById("prof-email").value = state.currentUser.email;
  document.getElementById("prof-phone").value = state.currentUser.phone;
}

function saveProfile() {
  const name = document.getElementById("prof-name").value.trim();
  const email = document.getElementById("prof-email").value.trim();
  const phone = document.getElementById("prof-phone").value.trim();
  const pass = document.getElementById("prof-password").value;
  const confirmPass = document.getElementById("prof-confirm").value;
  if (pass && pass !== confirmPass) return alert("Passwords do not match!");
  const u = state.users.find(x => x.id === state.currentUser.id);
  u.name = name; u.email = email; u.phone = phone;
  if (pass) u.password = pass;
  state.currentUser = u;
  saveState();
  alert("Profile updated successfully!");
}

init();
