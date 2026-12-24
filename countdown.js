function getNewYearCountdown(now) {
  const year = now.getFullYear();
  if (now.getMonth() === 0 && now.getDate() === 1) {
    return { isNewYear: true, year };
  }

  const target = new Date(year + 1, 0, 1);
  const secondsLeft = Math.ceil((target - now) / 1000);
  return {
    isNewYear: false,
    year: target.getFullYear(),
    days: Math.floor(secondsLeft / 86400),
    hours: Math.floor(secondsLeft / 3600) % 24,
    minutes: Math.floor(secondsLeft / 60) % 60,
    seconds: secondsLeft % 60,
  };
}

const yearLabel = document.getElementById("year");
const message = document.getElementById("message");
const countdown = document.getElementById("countdown");
const units = ["days", "hours", "minutes", "seconds"];
const values = units.map((unit) => document.getElementById(unit));

function updateCountdown() {
  const time = getNewYearCountdown(new Date());
  const year = String(time.year);
  if (yearLabel.textContent !== year) yearLabel.textContent = year;
  countdown.hidden = time.isNewYear;

  const caption = time.isNewYear ? "元旦快乐，愿新的一年平安顺遂！" : "距离新年零点还有";
  if (message.textContent !== caption) message.textContent = caption;

  if (!time.isNewYear) {
    values.forEach((element, index) => {
      element.textContent = String(time[units[index]]).padStart(2, "0");
    });
  }
}

updateCountdown();
setInterval(updateCountdown, 250);
