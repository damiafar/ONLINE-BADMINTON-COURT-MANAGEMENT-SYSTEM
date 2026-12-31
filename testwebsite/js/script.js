// 1. INITIAL DATA & LOCALSTORAGE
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

function getToday() {
  return new Date().toISOString().split("T")[0];
}

const defaultCourts = [
  { id: 1, name: "Court 1", rate: 15, status: "Active" },
  { id: 2, name: "Court 2", rate: 15, status: "Active" },
  { id: 3, name: "Court 3", rate: 15, status: "Maintenance" },
  { id: 4, name: "Court 4", rate: 15, status: "Active" }
];

const defaultEquipment = [
  { id: 1, name: "Yonex Racket", price: 5.0, stock: 12 },
  { id: 2, name: "Shuttlecock Tube", price: 3.0, stock: 25 },
  { id: 3, name: "Overgrip Tape", price: 4.0, stock: 18 }
];

const defaultUsers = [
  { name: "En. Muhamad Hafiz (Admin)", email: "admin@auraalam.com", password: "admin123", role: "admin" },
  { name: "Ahmad Faiz", email: "faiz@gmail.com", password: "123", role: "customer" }
];

const defaultBookings = [
  {
    id: "#AA1001",
    userEmail: "faiz@gmail.com",
    customer: "Ahmad Faiz",
    court: "Court 1",
    type: "Normal Booking",
    date: getToday(),
    slot: "08:00 PM - 09:00 PM",
    equipment: "2x Racket",
    qtyRacket: 2,
    qtyShuttle: 0,
    qtyGrip: 0,
    paymentMethod: "DuitNow QR",
    total: 25.0,
    receipt: "receipt1.pdf",
    status: "Confirmed"
  },
  {
    id: "#AA1002",
    userEmail: "danial@gmail.com",
    customer: "Danial Hakim",
    court: "Court 2",
    type: "Normal Booking",
    date: getToday(),
    slot: "09:00 PM - 10:00 PM",
    equipment: "None",
    qtyRacket: 0,
    qtyShuttle: 0,
    qtyGrip: 0,
    paymentMethod: "Cash",
    total: 15.0,
    receipt: "N/A (Cash)",
    status: "Pending"
  },
  {
    id: "#AA1003",
    userEmail: "siti@gmail.com",
    customer: "Siti Aisyah",
    court: "Court 1",
    type: "Normal Booking",
    date: getToday(),
    slot: "10:00 AM - 11:00 AM",
    equipment: "2x Racket",
    qtyRacket: 2,
    qtyShuttle: 0,
    qtyGrip: 0,
    paymentMethod: "Bank Transfer (Manual)",
    total: 25.0,
    receipt: "receipt3.pdf",
    status: "Pending"
  }
];

let courts = JSON.parse(localStorage.getItem("auraAlamCourts")) || defaultCourts;
let equipment = JSON.parse(localStorage.getItem("auraAlamEquipment")) || defaultEquipment;
let users = JSON.parse(localStorage.getItem("auraAlamUsers")) || defaultUsers;
let bookings = JSON.parse(localStorage.getItem("auraAlamBookings")) || defaultBookings;

function saveCourts() {
  localStorage.setItem("auraAlamCourts", JSON.stringify(courts));
}
function saveEquipment() {
  localStorage.setItem("auraAlamEquipment", JSON.stringify(equipment));
}
function saveUsers() {
  localStorage.setItem("auraAlamUsers", JSON.stringify(users));
}
function saveBookings() {
  localStorage.setItem("auraAlamBookings", JSON.stringify(bookings));
}

let draftBooking = null;
let currentUser = JSON.parse(localStorage.getItem("auraAlamCurrentUser")) || null;

// 2. NAVIGATION & ACCESS CONTROL
const customerPages = ["booking", "payment", "my-bookings"];
const adminPages = ["admin-dashboard", "admin-courts", "admin-bookings"];

function showPage(pageId) {
  if (customerPages.includes(pageId) && (!currentUser || currentUser.role !== "customer")) {
    alert("Please log in as a Customer to access this page.");
    pageId = "login";
  }

  if (adminPages.includes(pageId) && (!currentUser || currentUser.role !== "admin")) {
    alert("Admin access only. Please log in as Admin.");
    pageId = "login";
  }

  document.querySelectorAll(".page").forEach((p) => p.classList.remove("active"));
  const target = document.getElementById(`page-${pageId}`);
  if (target) target.classList.add("active");

  if (pageId === "availability") renderAvailabilityTable();
  if (pageId === "booking") updateCourtDropdownStatus();
  if (pageId === "my-bookings") renderMyBookings();
  if (pageId === "payment") updatePaymentUI();
  if (pageId === "admin-dashboard") renderAdminDashboard();
  if (pageId === "admin-courts") renderAdminCourtsAndEquipment();
  if (pageId === "admin-bookings") renderAdminBookings();

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function handleBookNow() {
  if (!currentUser) {
    alert("Please log in first to make a booking.");
    showPage("login");
  } else if (currentUser.role === "admin") {
    showPage("admin-dashboard");
  } else {
    showPage("booking");
  }
}

function updateNavbar() {
  const publicNav = document.getElementById("publicNav");
  const adminNav = document.getElementById("adminNav");
  const authLink = document.getElementById("authLink");
  const custLogoutBtn = document.getElementById("custLogoutBtn");
  const custOnlyLinks = document.querySelectorAll(".cust-only");
  const publicFooter = document.getElementById("publicFooter");
  const adminFooter = document.getElementById("adminFooter");

  if (!currentUser) {
    publicNav.classList.remove("hidden");
    adminNav.classList.add("hidden");
    authLink.classList.remove("hidden");
    custLogoutBtn.classList.add("hidden");
    custOnlyLinks.forEach((el) => el.classList.add("hidden"));
    publicFooter.classList.remove("hidden");
    adminFooter.classList.add("hidden");
  } else if (currentUser.role === "customer") {
    publicNav.classList.remove("hidden");
    adminNav.classList.add("hidden");
    authLink.classList.add("hidden");
    custLogoutBtn.classList.remove("hidden");
    custOnlyLinks.forEach((el) => el.classList.remove("hidden"));
    publicFooter.classList.remove("hidden");
    adminFooter.classList.add("hidden");
  } else if (currentUser.role === "admin") {
    publicNav.classList.add("hidden");
    adminNav.classList.remove("hidden");
    publicFooter.classList.add("hidden");
    adminFooter.classList.remove("hidden");
  }
}

function init() {
  const today = getToday();
  const availDateEl = document.getElementById("availDate");
  const bookDateEl = document.getElementById("bookDate");

  // Halang pilih tarikh sebelum hari ini
  availDateEl.value = today;
  availDateEl.min = today;
  bookDateEl.value = today;
  bookDateEl.min = today;

  const slotSelect = document.getElementById("bookSlot");
  timeSlots
    .filter((s) => s !== "BREAK")
    .forEach((slot) => {
      const opt = document.createElement("option");
      opt.value = slot;
      opt.textContent = slot;
      slotSelect.appendChild(opt);
    });

  bookDateEl.addEventListener("change", updateCourtDropdownStatus);
  slotSelect.addEventListener("change", updateCourtDropdownStatus);

  const qrImg = document.getElementById("qrImage");
  if (qrImg) {
    qrImg.addEventListener("error", () => {
      qrImg.classList.add("hidden");
      document.getElementById("qrFallback").classList.remove("hidden");
    });
  }

  updateNavbar();
  renderAvailabilityTable();
  updateCourtDropdownStatus();
  calculateTotal();
}

// 3. AUTH: LOGIN, REGISTER & RESET PASSWORD
function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById("loginEmail").value.trim().toLowerCase();
  const password = document.getElementById("loginPassword").value;
  const selectedRole = document.getElementById("loginRole").value;

  const matchedUser = users.find((u) => u.email === email);

  if (!matchedUser) {
    alert("Account not found! Please register first.");
    return;
  }

  if (matchedUser.password !== password) {
    alert("Incorrect password! Please try again.");
    return;
  }

  if (matchedUser.role !== selectedRole) {
    if (selectedRole === "admin") {
      alert("Access denied! This is a Customer account, not an Admin account.");
    } else {
      alert("Please select the 'Admin' role to log in to the Admin account.");
    }
    return;
  }

  currentUser = {
    name: matchedUser.name,
    email: matchedUser.email,
    role: matchedUser.role
  };
  localStorage.setItem("auraAlamCurrentUser", JSON.stringify(currentUser));

  updateNavbar();
  e.target.reset();

  if (currentUser.role === "admin") {
    showPage("admin-dashboard");
  } else {
    showPage("booking");
  }
}

function handleRegister(e) {
  e.preventDefault();
  const name = document.getElementById("regName").value.trim();
  const email = document.getElementById("regEmail").value.trim().toLowerCase();
  const password = document.getElementById("regPassword").value;

  const existingUser = users.find((u) => u.email === email);
  if (existingUser) {
    alert("This email is already registered! Please log in.");
    return;
  }

  users.push({ name, email, password, role: "customer" });
  saveUsers();
  alert(`Account created for ${name}! You can now log in.`);
  e.target.reset();
}

function toggleResetForm(showReset) {
  document.getElementById("loginBox").classList.toggle("hidden", showReset);
  document.getElementById("resetBox").classList.toggle("hidden", !showReset);
}

function handleResetPassword(e) {
  e.preventDefault();
  const email = document.getElementById("resetEmail").value.trim().toLowerCase();
  const newPass = document.getElementById("resetNewPass").value;
  const confirmPass = document.getElementById("resetConfirmPass").value;

  if (newPass !== confirmPass) {
    alert("Passwords do not match. Please try again.");
    return;
  }

  const user = users.find((u) => u.email === email);
  if (!user) {
    alert("This email is not registered in the system!");
    return;
  }

  if (user.role === "admin") {
    alert("The Admin password cannot be reset here.");
    return;
  }

  user.password = newPass;
  saveUsers();
  alert(`Password for ${email} has been reset! You can now log in with your new password.`);
  e.target.reset();
  toggleResetForm(false);
}

function logout() {
  currentUser = null;
  draftBooking = null;
  localStorage.removeItem("auraAlamCurrentUser");
  updateNavbar();
  showPage("home");
}

// 4. INQUIRY
function submitInquiry(e) {
  e.preventDefault();
  alert("Thank you! Your inquiry message has been sent to Dewan Badminton Aura Alam.");
  e.target.reset();
}

// 5. AVAILABILITY TABLE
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

// 6. BOOKING & PRICING
function updateCourtDropdownStatus() {
  const courtSelect = document.getElementById("bookCourt");
  const date = document.getElementById("bookDate").value;
  const slot = document.getElementById("bookSlot").value;
  if (!courtSelect || !date || !slot) return;

  Array.from(courtSelect.options).forEach((opt) => {
    const val = opt.value;
    if (val === "Full Hall") {
      const anyMaint = courts.some((c) => c.status === "Maintenance");
      const anyBooked = bookings.some(
        (b) =>
          b.date === date &&
          b.slot === slot &&
          (b.status === "Confirmed" || b.status === "Pending")
      );
      opt.textContent = anyMaint
        ? "Full Hall (All 4 Courts) - [Maintenance]"
        : anyBooked
        ? "Full Hall (All 4 Courts) - [Booked]"
        : "Full Hall (All 4 Courts)";
      return;
    }

    const courtObj = courts.find((c) => c.name === val);
    const isBooked = bookings.some(
      (b) =>
        b.date === date &&
        b.slot === slot &&
        (b.court === val || b.court === "Full Hall") &&
        (b.status === "Confirmed" || b.status === "Pending")
    );

    opt.textContent =
      courtObj && courtObj.status === "Maintenance"
        ? `${val} - [Maintenance]`
        : isBooked
        ? `${val} - [Booked]`
        : val;
  });
}

function calculateTotal() {
  const type = document.querySelector('input[name="bookingType"]:checked').value;
  const courtSelect = document.getElementById("bookCourt");

  if (type === "Event (Full Hall)") {
    courtSelect.value = "Full Hall";
    courtSelect.disabled = true;
  } else {
    courtSelect.disabled = false;
    if (courtSelect.value === "Full Hall") {
      courtSelect.value = "Court 1";
    }
  }

  const basePrice = type === "Event (Full Hall)" ? 208 : 15;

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

  // Halang tempahan tarikh lepas
  if (date < getToday()) {
    alert("Sorry, you cannot book a past date. Please select today or a future date.");
    return;
  }

  const selectedCourtObj = courts.find((c) => c.name === court);
  if (selectedCourtObj && selectedCourtObj.status === "Maintenance") {
    alert(`Sorry, ${court} is currently under Maintenance and cannot be booked.`);
    return;
  }

  if (type === "Event (Full Hall)" && courts.some((c) => c.status === "Maintenance")) {
    alert("Sorry, Full Hall booking is unavailable because one or more courts are currently under Maintenance.");
    return;
  }

  const alreadyBooked = bookings.some(
    (b) =>
      b.date === date &&
      b.slot === slot &&
      (b.court === court || b.court === "Full Hall" || court === "Full Hall") &&
      (b.status === "Confirmed" || b.status === "Pending")
  );
  if (alreadyBooked) {
    alert(`Sorry, ${court} is already booked on ${date} at ${slot}. Please choose another court or time slot.`);
    return;
  }

  const r = parseInt(document.getElementById("qtyRacket").value) || 0;
  const s = parseInt(document.getElementById("qtyShuttle").value) || 0;
  const g = parseInt(document.getElementById("qtyGrip").value) || 0;

  // Semak jika kuantiti melebihi stok sedia ada
  if (r > equipment[0].stock) {
    alert(`Sorry, only ${equipment[0].stock} Yonex Racket(s) left in stock.`);
    return;
  }
  if (s > equipment[1].stock) {
    alert(`Sorry, only ${equipment[1].stock} Shuttlecock Tube(s) left in stock.`);
    return;
  }
  if (g > equipment[2].stock) {
    alert(`Sorry, only ${equipment[2].stock} Overgrip Tape(s) left in stock.`);
    return;
  }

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
    qtyRacket: r,
    qtyShuttle: s,
    qtyGrip: g,
    total
  };

  document.getElementById("payName").value = currentUser ? currentUser.name : "";
  document.getElementById("paymentSummary").innerHTML = `
    <p><strong>Type:</strong> ${draftBooking.type}</p>
    <p><strong>Court:</strong> ${draftBooking.court}</p>
    <p><strong>Date & Time:</strong> ${draftBooking.date} | ${draftBooking.slot}</p>
    <p><strong>Equipment:</strong> ${draftBooking.equipment}</p>
    <hr class="summary-divider" />
    <p><strong>Total Payable: RM ${draftBooking.total.toFixed(2)}</strong></p>
  `;

  showPage("payment");
}

// 7. PAYMENT UI & SUBMIT BOOKING
function updatePaymentUI() {
  const method = document.getElementById("payMethod").value;
  const qrBox = document.getElementById("qrBox");
  const bankBox = document.getElementById("bankBox");
  const cashBox = document.getElementById("cashBox");
  const receiptGroup = document.getElementById("receiptGroup");
  const receiptInput = document.getElementById("payReceipt");

  qrBox.classList.add("hidden");
  bankBox.classList.add("hidden");
  cashBox.classList.add("hidden");

  if (method === "DuitNow QR") {
    qrBox.classList.remove("hidden");
    receiptGroup.classList.remove("hidden");
    receiptInput.required = true;
  } else if (method === "Bank Transfer (Manual)") {
    bankBox.classList.remove("hidden");
    receiptGroup.classList.remove("hidden");
    receiptInput.required = true;
  } else {
    cashBox.classList.remove("hidden");
    receiptGroup.classList.add("hidden");
    receiptInput.required = false;
    receiptInput.value = "";
  }
}

function submitBooking(e) {
  e.preventDefault();
  if (!draftBooking) return;

  const customer = document.getElementById("payName").value;
  const paymentMethod = document.getElementById("payMethod").value;
  const fileInput = document.getElementById("payReceipt");
  const file = fileInput.files[0];
  const receiptName =
    paymentMethod === "Cash"
      ? "N/A (Cash)"
      : file
      ? file.name
      : "receipt.pdf";
  const receiptUrl =
    paymentMethod === "Cash" || !file ? null : URL.createObjectURL(file);

  const newBooking = {
    id: `#AA${1000 + bookings.length + 1}`,
    userEmail: currentUser.email,
    customer,
    ...draftBooking,
    paymentMethod,
    receipt: receiptName,
    receiptUrl: receiptUrl,
    status: "Pending"
  };

  bookings.unshift(newBooking);
  saveBookings();

  // Tolak stok equipment bila booking berjaya dihantar
  if (draftBooking.qtyRacket) equipment[0].stock = Math.max(0, equipment[0].stock - draftBooking.qtyRacket);
  if (draftBooking.qtyShuttle) equipment[1].stock = Math.max(0, equipment[1].stock - draftBooking.qtyShuttle);
  if (draftBooking.qtyGrip) equipment[2].stock = Math.max(0, equipment[2].stock - draftBooking.qtyGrip);
  saveEquipment();

  draftBooking = null;
  e.target.reset();
  alert(`Booking ${newBooking.id} submitted via ${paymentMethod}! Status: Pending.`);
  showPage("my-bookings");
}

// 8. MY BOOKINGS (50% CANCELLATION PENALTY)
function renderMyBookings() {
  const tbody = document.getElementById("myBookingsBody");
  const myRecords = bookings.filter((b) => currentUser && b.userEmail === currentUser.email);

  if (myRecords.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" class="empty-cell">No bookings found for your account yet.</td></tr>`;
    return;
  }

  tbody.innerHTML = myRecords
    .map(
      (b) => `
      <tr>
        <td>${b.id}</td>
        <td>${b.court} (${b.type})</td>
        <td>${b.date}<br /><small>${b.slot}</small></td>
        <td>${b.equipment}</td>
        <td>${b.paymentMethod}</td>
        <td>
          RM ${b.total.toFixed(2)}
          ${
            b.status === "Cancelled" && b.refund !== undefined
              ? `<br /><small class="refund-note">Refund: RM ${b.refund.toFixed(2)}</small>`
              : ""
          }
        </td>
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
  if (!b) return;

  const deduction = b.total * 0.5;
  const refund = b.total - deduction;

  const confirmCancel = confirm(
    `Cancel booking ${id}?\n\n` +
    `Original Total: RM ${b.total.toFixed(2)}\n` +
    `50% Penalty Deduction: RM ${deduction.toFixed(2)}\n` +
    `Refundable Amount: RM ${refund.toFixed(2)}`
  );

  if (confirmCancel) {
    // Pulangkan stok equipment bila booking dibatalkan
    if (b.qtyRacket) equipment[0].stock += b.qtyRacket;
    if (b.qtyShuttle) equipment[1].stock += b.qtyShuttle;
    if (b.qtyGrip) equipment[2].stock += b.qtyGrip;
    saveEquipment();

    b.status = "Cancelled";
    b.total = deduction;
    b.refund = refund;
    saveBookings();
    renderMyBookings();
  }
}

// 9. ADMIN DASHBOARD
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

// 10. ADMIN COURTS & EQUIPMENT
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
  if (c) {
    c.status = c.status === "Active" ? "Maintenance" : "Active";
    saveCourts();
  }
  renderAdminCourtsAndEquipment();
}

function adjustStock(id, delta) {
  const eq = equipment.find((x) => x.id === id);
  if (eq) {
    eq.stock = Math.max(0, eq.stock + delta);
    saveEquipment();
  }
  renderAdminCourtsAndEquipment();
}

// 11. ADMIN MANAGE BOOKINGS
function renderAdminBookings() {
  document.getElementById("adminBookingsBody").innerHTML = bookings
    .map(
      (b) => `
      <tr>
        <td>${b.id}</td>
        <td>${b.customer}</td>
        <td>${b.court}<br /><small>${b.slot}</small></td>
        <td>${b.paymentMethod}</td>
        <td>RM ${b.total.toFixed(2)}</td>
        <td>${
          b.paymentMethod === "Cash"
            ? `<span class="tag tag-break">N/A (Cash)</span>`
            : `<a href="${b.receiptUrl || b.receipt}" target="_blank">${b.receipt}</a>`
        }</td>
        <td><span class="tag tag-${b.status.toLowerCase()}">${b.status}</span></td>
        <td>
          ${
            b.status === "Pending"
              ? `<button class="btn btn-primary btn-sm" onclick="decideBooking('${b.id}', 'Confirmed')">Approve</button>
                 <button class="btn btn-danger btn-sm btn-reject-text" onclick="decideBooking('${b.id}', 'Rejected')">Reject</button>`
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
  if (b) {
    b.status = status;
    saveBookings();
  }
  renderAdminBookings();
  renderAdminDashboard();
}

init();
