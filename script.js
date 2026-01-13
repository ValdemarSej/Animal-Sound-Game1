let audioContext;
let analyser;
let dataArray;

let mood = "happy";
let happyTime = 0;
let stars = localStorage.getItem("stars")
  ? parseInt(localStorage.getItem("stars"))
  : 0;

// Sound effects
const sounds = {
  happy: new Audio("happy.mp3"),
  sad: new Audio("sad.mp3"),
  verysad: new Audio("verysad.mp3")
};

function startMic() {
  navigator.mediaDevices.getUserMedia({ audio: true })
    .then(stream => {
      audioContext = new AudioContext();
      const mic = audioContext.createMediaStreamSource(stream);
      analyser = audioContext.createAnalyser();
      analyser.fftSize = 256;

      dataArray = new Uint8Array(analyser.frequencyBinCount);
      mic.connect(analyser);

      document.getElementById("stars").textContent = stars;

      setInterval(updateGame, 1000);
    })
    .catch(() => {
      alert("Microphone access is required to play.");
    });
}

function getVolume() {
  analyser.getByteFrequencyData(dataArray);
  let sum = 0;
  for (let i = 0; i < dataArray.length; i++) {
    sum += dataArray[i];
  }
  return sum / dataArray.length;
}

function updateGame() {
  let volume = getVolume();

  if (volume < 20) {
    setMood("happy");
    happyTime++;
  } 
  else if (volume < 40) {
    setMood("sad");
  } 
  else {
    setMood("verysad");
    happyTime = Math.max(0, happyTime - 2);
    if (stars > 0) {
      stars--;
      saveStars();
    }
  }

  if (happyTime >= 1200) {
    stars++;
    happyTime = 0;
    saveStars();
  }

  document.getElementById("stars").textContent = stars;
  document.getElementById("time").textContent = happyTime;
}

function setMood(newMood) {
  if (newMood !== mood) {
    mood = newMood;
    sounds[mood].currentTime = 0;
    sounds[mood].play();
  }

  const img = document.getElementById("animal");
  const moodText = document.getElementById("mood");

  if (mood === "happy") {
    img.src = "happy.png";
    moodText.textContent = "Mood: Happy 😊";
  } 
  else if (mood === "sad") {
    img.src = "sad.png";
    moodText.textContent = "Mood: Sad 😕";
  } 
  else {
    img.src = "verysad.png";
    moodText.textContent = "Mood: Very Sad 😢";
  }
}

function saveStars() {
  localStorage.setItem("stars", stars);
}
