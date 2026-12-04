const adpTime = document.getElementById("time");
const clockIn = document.getElementById("clock-in");
const submitBtn = document.getElementById("submit-btn");
const currentTime = document.getElementById("current-time");
const showInfoBtn = document.getElementById("info");
const clockInPicker = document.getElementById("clock-in-picker");
const clockInValue = document.getElementById("clock-in-value");
const clockDialog = document.getElementById("clock-dialog");
const clockFace = document.getElementById("clock-face");
const clockHand = document.getElementById("clock-hand");
const hourInput = document.getElementById("hour-input");
const minuteInput = document.getElementById("minute-input");
const dialInstruction = document.getElementById("dial-instruction");
const clockError = document.getElementById("clock-error");
const amButton = document.getElementById("am-button");
const pmButton = document.getElementById("pm-button");
let selectedHour = 12;
let selectedMinute = 0;
let selectedPeriod = "AM";
let dialMode = "hour";

//setting date at top
let now = new Date();
function liveTime() {
  now = new Date();
  currentTime.innerText = now.toLocaleTimeString();
}
liveTime();
setInterval(liveTime, 1000);

showInfoBtn.addEventListener("click", () => {
  const infoDiv = document.getElementById("info-div");
  infoDiv.classList.toggle("hidden");
});

function updateClockDisplay() {
  if (document.activeElement !== hourInput) {
    hourInput.value = String(selectedHour).padStart(2, "0");
  }
  if (document.activeElement !== minuteInput) {
    minuteInput.value = String(selectedMinute).padStart(2, "0");
  }
  hourInput.classList.toggle("active", dialMode === "hour");
  minuteInput.classList.toggle("active", dialMode === "minute");
  amButton.classList.toggle("active", selectedPeriod === "AM");
  pmButton.classList.toggle("active", selectedPeriod === "PM");
  amButton.setAttribute("aria-pressed", selectedPeriod === "AM");
  pmButton.setAttribute("aria-pressed", selectedPeriod === "PM");
}

function updateManualTimePart(input, part) {
  const value = input.value.trim();
  clockError.textContent = "";
  clockError.classList.add("hidden");

  if (!/^\d{1,2}$/.test(value)) {
    input.setAttribute("aria-invalid", "true");
    return;
  }

  const number = Number(value);
  if (part === "hour" && number >= 1 && number <= 12) {
    selectedHour = number;
  } else if (part === "minute" && number >= 0 && number <= 59) {
    selectedMinute = number;
  } else {
    input.setAttribute("aria-invalid", "true");
    return;
  }

  input.removeAttribute("aria-invalid");
  renderClockFace();
}

function renderClockFace() {
  clockFace.querySelectorAll(".dial-value").forEach((value) => value.remove());
  clockFace.setAttribute(
    "aria-label",
    dialMode === "hour" ? "Choose hour" : "Choose minute"
  );
  dialInstruction.textContent =
    dialMode === "hour" ? "Choose hour" : "Choose minute";

  const values =
    dialMode === "hour"
      ? Array.from({ length: 12 }, (_, index) => index + 1)
      : Array.from({ length: 12 }, (_, index) => index * 5);

  values.forEach((value, index) => {
    const position = dialMode === "hour" ? value % 12 : index;
    const angle = (position / 12) * Math.PI * 2 - Math.PI / 2;
    const button = document.createElement("button");
    const label =
      dialMode === "hour"
        ? `${value} o'clock`
        : `${String(value).padStart(2, "0")} minutes`;
    button.type = "button";
    button.className = "dial-value";
    button.textContent =
      dialMode === "minute" ? String(value).padStart(2, "0") : String(value);
    button.setAttribute("aria-label", label);
    button.dataset.value = String(value);
    button.style.left = `${50 + Math.cos(angle) * 40}%`;
    button.style.top = `${50 + Math.sin(angle) * 40}%`;
    if (
      (dialMode === "hour" && selectedHour === value) ||
      (dialMode === "minute" && selectedMinute === value)
    ) {
      button.classList.add("selected");
      button.setAttribute("aria-pressed", "true");
    } else {
      button.setAttribute("aria-pressed", "false");
    }
    clockFace.append(button);
  });

  const handValue = dialMode === "hour" ? selectedHour % 12 : selectedMinute;
  const handAngle =
    dialMode === "hour" ? (handValue / 12) * 360 : (handValue / 60) * 360;
  clockHand.style.transform = `rotate(${handAngle - 90}deg)`;
  updateClockDisplay();
}

function chooseDialValue(value) {
  if (dialMode === "hour") {
    selectedHour = value;
    dialMode = "minute";
  } else {
    selectedMinute = value;
  }
  renderClockFace();
}

function selectClockPosition(event) {
  const bounds = clockFace.getBoundingClientRect();
  const centerX = bounds.left + bounds.width / 2;
  const centerY = bounds.top + bounds.height / 2;
  const angle =
    (Math.atan2(event.clientY - centerY, event.clientX - centerX) +
      Math.PI / 2 +
      Math.PI * 2) %
    (Math.PI * 2);

  if (dialMode === "hour") {
    chooseDialValue(Math.round((angle / (Math.PI * 2)) * 12) % 12 || 12);
  } else {
    chooseDialValue(Math.round((angle / (Math.PI * 2)) * 60) % 60);
  }
}

clockInPicker.addEventListener("click", () => {
  const [storedHours, storedMinutes] = clockIn.value
    ? clockIn.value.split(":").map(Number)
    : [now.getHours(), now.getMinutes()];
  selectedPeriod = storedHours >= 12 ? "PM" : "AM";
  selectedHour = storedHours % 12 || 12;
  selectedMinute = storedMinutes;
  dialMode = "hour";
  renderClockFace();
  clockDialog.showModal();
});

hourInput.addEventListener("focus", () => {
  dialMode = "hour";
  renderClockFace();
  hourInput.select();
});

minuteInput.addEventListener("focus", () => {
  dialMode = "minute";
  renderClockFace();
  minuteInput.select();
});

hourInput.addEventListener("input", () => {
  updateManualTimePart(hourInput, "hour");
});

minuteInput.addEventListener("input", () => {
  updateManualTimePart(minuteInput, "minute");
});

amButton.addEventListener("click", () => {
  selectedPeriod = "AM";
  updateClockDisplay();
});

pmButton.addEventListener("click", () => {
  selectedPeriod = "PM";
  updateClockDisplay();
});

clockFace.addEventListener("click", (event) => {
  const dialButton = event.target.closest(".dial-value");
  if (dialButton) {
    chooseDialValue(Number(dialButton.dataset.value));
    return;
  }
  selectClockPosition(event);
});

document.getElementById("cancel-clock").addEventListener("click", () => {
  clockDialog.close();
});

document.getElementById("confirm-clock").addEventListener("click", () => {
  const hourValue = hourInput.value.trim();
  const minuteValue = minuteInput.value.trim();
  const hour = Number(hourValue);
  const minute = Number(minuteValue);

  if (!/^\d{1,2}$/.test(hourValue) || hour < 1 || hour > 12) {
    clockError.textContent = "Enter an hour from 1 to 12.";
    clockError.classList.remove("hidden");
    hourInput.setAttribute("aria-invalid", "true");
    hourInput.focus();
    return;
  }

  if (!/^\d{1,2}$/.test(minuteValue) || minute < 0 || minute > 59) {
    clockError.textContent = "Enter minutes from 0 to 59.";
    clockError.classList.remove("hidden");
    minuteInput.setAttribute("aria-invalid", "true");
    minuteInput.focus();
    return;
  }

  hourInput.removeAttribute("aria-invalid");
  minuteInput.removeAttribute("aria-invalid");
  selectedHour = hour;
  selectedMinute = minute;
  let hours = selectedHour % 12;
  if (selectedPeriod === "PM") {
    hours += 12;
  }
  clockIn.value = `${String(hours).padStart(2, "0")}:${String(
    selectedMinute
  ).padStart(2, "0")}`;
  clockInValue.textContent = `${String(selectedHour).padStart(
    2,
    "0"
  )}:${String(selectedMinute).padStart(2, "0")} ${selectedPeriod}`;
  clockError.textContent = "";
  clockError.classList.add("hidden");
  clockDialog.close();
});

//jhandle submit button
submitBtn.addEventListener("click", () => {
  if (!clockIn.value) {
    alert("Please select your last clock-in time.");
    return;
  }

  const [hours, minutes] = clockIn.value.split(":").map(Number);

  let remainingTime =
    adpTime.value <= 40
      ? Number(40 - adpTime.value) * 60
      : (40 - Number(adpTime.value - 40)) * 60;

  // Create a Date object for the clock-in time
  const clockInDate = new Date();
  clockInDate.setHours(hours, minutes, 0, 0);

  // Add the remainingTime (in minutes) to the clock-in time
  clockInDate.setMinutes(clockInDate.getMinutes() + remainingTime);

  // Format the resulting time back to 12-hour clock format
  const resultTime = clockInDate.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

  // Display resultTime
  console.log(`Resulting Time: ${resultTime}`);
  const result = document.getElementById("time-out");
  result.innerText = `Clock out at: ${resultTime}`;

  result.classList.remove("hidden");
});
