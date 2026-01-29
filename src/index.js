
const STAGES = [
    { name: "seedling", start: 0.00, end: 0.25 }, // 0% - 25%
    { name: "stage1",   start: 0.25, end: 0.50 }, // 25% - 50% (one-shot)
    { name: "stage2",   start: 0.25, end: 0.50 }, // 25% - 50% (looping after stage1 completes)
    { name: "stage3",   start: 0.50, end: 0.75 }, // 50% - 75%
    { name: "stage4",   start: 0.75, end: 1.01 }  // 75% - 100%
];


let currentStageName = null;
let isRunning = false;
let stage1Completed = false;
let stage3Completed = false;
let stage5Completed = false;
let blossomCompleted = false;



const appDisplay = document.getElementById('appDisplay');

const inputViewHTML = `
  <input type="number" id="hourInput" placeholder="hr" min="0" max="23">
  <input type="number" id="minuteInput" placeholder="min" min="0" max="59">
`;

const runningViewHTML = `
  <div class="timer-running">
    <div id="timeDisplay">00:00:00</div>
  </div>
  <div id="plantSprite" class="sprite seedling"></div>
`;


const inputHTML = inputViewHTML;

document.getElementById('startButton').addEventListener('click', startTimer);
document.getElementById('resetButton').addEventListener('click', resetTimer);
document.getElementById("stopButton").addEventListener("click", stopTimer);


let totalSeconds = 0;
let startingSeconds = 0;
let timerInterval= null;


function startTimer() {

    if (!isRunning && totalSeconds > 0 && document.getElementById("timeDisplay")) {
        startCountdown();
        return;
    }

    const hours = parseInt(document.getElementById('hourInput').value) || 0;
    const minutes = parseInt(document.getElementById('minuteInput').value) || 0;

    totalSeconds = (hours * 3600) + (minutes * 60);

    if (totalSeconds <= 0) {
        alert('Please enter a valid time duration.');
        return;
    }

    startingSeconds = totalSeconds;
    currentStageName = null;

    appDisplay.innerHTML = runningViewHTML;


    updateDisplay();
    updateGrowthStage();
    startCountdown();

}


function startCountdown() {
    if (isRunning) return;
    isRunning = true;

    clearInterval(timerInterval);

    timerInterval = setInterval(() => {

        totalSeconds--;

        updateDisplay();
        updateGrowthStage();

        if (totalSeconds <= 0) {
            clearInterval(timerInterval);
            isRunning = false;

            appDisplay.innerHTML = `
            <div class="timer-running">
            <div id="timer-finished">Time to take a break!</div>
            </div>
            <div id="plantSprite" class="sprite blossomOnce"></div>`;

            playBlossomSequence();
            return;
        }


    }, 1000);
}

function updateDisplay() {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    document.getElementById('timeDisplay').innerText =
        `${String(hours).padStart(2,'0')}:${String(minutes).padStart(2,'0')}:${String(seconds).padStart(2,'0')}`;
}

function resetTimer(){
    clearInterval(timerInterval);
    totalSeconds = 0;
    startingSeconds = 0;
    stage1Completed = false;
    stage3Completed = false;
    stage5Completed = false;
    blossomCompleted = false;
    currentStageName = null;
    appDisplay.innerHTML = inputHTML;
}


function stopTimer() {
    if (!isRunning) return;

    clearInterval(timerInterval);
    isRunning = false;
    timerInterval = null;
}

function setSeedlingStage() {
    const sprite = document.getElementById('plantSprite');
    if(!sprite) return;

    sprite.className = "sprite seedling";
}

function updateGrowthStage() {
    const elapsed = startingSeconds - totalSeconds;
    const progress = elapsed / startingSeconds;

    // 0% - 25%: seedling (loop)
    if (progress < 0.25) {
        setSpriteStage("seedling");
        return;
    }

    // 25% - 50%: stage1 one-shot, then stage2 loop
    if (progress < 0.50) {
        setSpriteStage(stage1Completed ? "stage2" : "stage1");
        return;
    }

    // 50% - 75%: stage3 one-shot, then stage4 loop
    if (progress < 0.75) {
        setSpriteStage(stage3Completed ? "stage4" : "stage3");
        return;
    }

    // 75%+: next stage later (you can add stage5 here)
    setSpriteStage(stage5Completed ? "stage6" : "stage5");
}




function setSpriteStage(stageName) {
    if (stageName === currentStageName) return;

    currentStageName = stageName;

    const sprite = document.getElementById('plantSprite');
    if(!sprite) return;

    sprite.className = `sprite ${stageName}`;

    // Play stage1 only once, then move on
    if (stageName === "stage1" && !stage1Completed) {
        const onEnd = (e) => {
            if (e.animationName !== "stage1Animation") return;

            stage1Completed = true;
            sprite.removeEventListener("animationend", onEnd);

            // Move to the next stage immediately
            setSpriteStage("stage2");
        };

        sprite.addEventListener("animationend", onEnd);
    }

    if (stageName === "stage3" && !stage3Completed) {
        const onEnd = (e) => {
            if (e.animationName !== "stage3Animation") return;
            stage3Completed = true;
            sprite.removeEventListener("animationend", onEnd);
            setSpriteStage("stage4");
        };
        sprite.addEventListener("animationend", onEnd);
    }

    if (stageName === "stage5" && !stage5Completed) {
        const onEnd = (e) => {
            if (e.animationName !== "stage5Animation") return;

            stage5Completed = true;
            sprite.removeEventListener("animationend", onEnd);

            // after medium growth finishes, start looping large plant
            setSpriteStage("stage6");
        };

        sprite.addEventListener("animationend", onEnd);
    }

}

function playBlossomSequence() {
    const sprite = document.getElementById("plantSprite");
    if (!sprite || blossomCompleted) return;

    blossomCompleted = true;

    // Start one-shot
    sprite.className = "sprite blossomOnce";

    const onEnd = (e) => {
        if (e.animationName !== "blossomOnceAnim") return;
        sprite.removeEventListener("animationend", onEnd);

        // Switch to looping last 4 frames
        sprite.className = "sprite blossomIdle";
    };

    sprite.addEventListener("animationend", onEnd);
}

