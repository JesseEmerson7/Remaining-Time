const adpTime = document.getElementById("time");
const clockIn = document.getElementById("clock-in");
const submitBtn = document.getElementById("submit-btn");
const currentTime = document.getElementById("current-time");
const showInfoBtn = document.getElementById("info");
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
