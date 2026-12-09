/* ==============================
   RED SEA UNIVERSITY LUCKY DRAW
============================== */

// 1. HTML ELEMENTS

const drawDisplay =
    document.getElementById("drawDisplay");

const displayValue =
    document.getElementById("displayValue");

const stageLabel =
    document.getElementById("stageLabel");

const stageTitle =
    document.getElementById("stageTitle");

const countdownTrack =
    document.getElementById("countdownTrack");

const countdownNumber =
    document.getElementById("countdownNumber");

const winnerBanner =
    document.getElementById("winnerBanner");

const winnerNumber =
    document.getElementById("winnerNumber");

const startButton =
    document.getElementById("startButton");

const fullscreenButton =
    document.getElementById("fullscreenButton");

const resetButton =
    document.getElementById("resetButton");

const statusLine =
    document.getElementById("statusLine");

const historyList =
    document.getElementById("historyList");

const historyCount =
    document.getElementById("historyCount");


// 2. SYSTEM VARIABLES

let isRunning = false;

let previousWinners = [];


// 3. RANDOM NUMBER GENERATOR

function randomBelow(max) {

    const limit =
        Math.floor(4294967296 / max) * max;

    const values = new Uint32Array(1);

    let value;

    do {

        crypto.getRandomValues(values);

        value = values[0];

    } while (value >= limit);

    return value % max;

}


// 4. GENERATE RANDOM NUMBER

function randomNumber() {

    return randomBelow(230) + 1;

}


// 5. WAIT FUNCTION

function wait(milliseconds) {

    return new Promise(resolve => {

        setTimeout(resolve, milliseconds);

    });

}


// 6. CHANGE STAGE

function setStage(mode) {

    drawDisplay.classList.remove(
        "spinning",
        "winner",
        "countdown-active"
    );

    if (mode === "ready") {

        stageLabel.textContent = "WELCOME";

        stageTitle.textContent = "LUCKY DRAW";

        displayValue.textContent = "---";

        countdownTrack.hidden = true;

        winnerBanner.hidden = true;

    }

    else if (mode === "counting") {

        stageLabel.textContent = "GET READY";

        stageTitle.textContent =
            "THE DRAW IS STARTING";

        countdownTrack.hidden = false;

        winnerBanner.hidden = true;

        // COUNTDOWN INSIDE CLOCK
        drawDisplay.classList.add("countdown-active");

    }

    else if (mode === "spinning") {

        stageLabel.textContent =
            "NUMBER SELECTION";

        stageTitle.textContent = "GOOD LUCK!";

        countdownTrack.hidden = true;

        winnerBanner.hidden = true;

        drawDisplay.classList.remove("countdown-active");

        drawDisplay.classList.add("spinning");

    }

}


// 7. COUNTDOWN 3 TO 1

async function startCountdown() {

    for (let count = 3; count >= 1; count--) {

        countdownNumber.textContent = count;

        statusLine.textContent =
            "Get ready for the lucky draw!";

        await wait(1000);

    }

    countdownNumber.textContent = "GO!";

    await wait(400);

}


// 8. SELECT WINNER

function selectWinner() {

    const availableNumbers = [];

    for (
        let number = 1;
        number <= 230;
        number++
    ) {

        if (!previousWinners.includes(number)) {

            availableNumbers.push(number);

        }

    }

    if (availableNumbers.length === 0) {

        return null;

    }

    const index =
        randomBelow(availableNumbers.length);

    return availableNumbers[index];

}


// 9. SPIN ANIMATION

async function spinAnimation(winningNumber) {

    let elapsed = 0;

    let interval = 45;

    const totalSpinTime = 6000;

    while (elapsed < totalSpinTime) {

        displayValue.textContent =
            String(randomNumber()).padStart(3, "0");

        await wait(interval);

        elapsed += interval;

        const progress =
            elapsed / totalSpinTime;

        // Slowly stop the clock

        interval =
            45 + Math.pow(progress, 3) * 500;

    }

    // Show final winner

    displayValue.textContent =
        String(winningNumber).padStart(3, "0");

}


// 10. SHOW WINNER

function showWinner(number) {

    drawDisplay.classList.remove(
        "spinning",
        "countdown-active"
    );

    drawDisplay.classList.add("winner");

    stageLabel.textContent = "DRAW COMPLETED";

    stageTitle.textContent = "CONGRATULATIONS!";

    displayValue.textContent =
        String(number).padStart(3, "0");

    winnerNumber.textContent =
        String(number).padStart(3, "0");

    winnerBanner.hidden = false;

    statusLine.textContent =
        "Winning number successfully selected.";

    document.body.classList.add("celebrating");

    renderHistory();

}


// 11. MAIN DRAW FUNCTION

async function startDraw() {

    if (isRunning) return;

    if (previousWinners.length >= 230) {

        statusLine.textContent =
            "All numbers have been selected.";

        return;

    }

    isRunning = true;

    startButton.disabled = true;

    startButton.textContent = "DRAW IN PROGRESS";

    document.body.classList.remove("celebrating");

    winnerBanner.hidden = true;


    // STEP 1: COUNTDOWN

    setStage("counting");

    await startCountdown();


    // STEP 2: SELECT NUMBER

    const winningNumber = selectWinner();

    if (winningNumber === null) {

        statusLine.textContent =
            "No available numbers remaining.";

        isRunning = false;

        startButton.disabled = false;

        return;

    }


    // STEP 3: SPIN

    setStage("spinning");

    statusLine.textContent =
        "Selecting the winning number...";

    await spinAnimation(winningNumber);


    // STEP 4: ADD WINNER

    previousWinners.unshift(winningNumber);


    // STEP 5: DISPLAY RESULT

    showWinner(winningNumber);


    // STEP 6: ENABLE BUTTON

    startButton.disabled = false;

    startButton.textContent = "DRAW AGAIN";

    isRunning = false;

}


// 12. RESULTS HISTORY

function renderHistory() {

    historyCount.textContent =
        previousWinners.length;

    historyList.innerHTML = "";


    if (previousWinners.length === 0) {

        const emptyMessage =
            document.createElement("p");

        emptyMessage.className = "empty-history";

        emptyMessage.textContent =
            "No winners have been selected yet.";

        historyList.appendChild(emptyMessage);

        return;

    }


    previousWinners.forEach(
        (number, index) => {

            const item =
                document.createElement("span");

            item.className = "history-item";

            if (index === 0) {

                item.classList.add("latest");

            }

            item.textContent =
                String(number).padStart(3, "0");

            historyList.appendChild(item);

        }
    );

}


// 13. START DRAW BUTTON

startButton.addEventListener(
    "click",
    startDraw
);


// 14. FULL SCREEN BUTTON

fullscreenButton.addEventListener(
    "click",
    async function () {

        try {

            if (!document.fullscreenElement) {

                await document.documentElement.requestFullscreen();

            }

            else {

                await document.exitFullscreen();

            }

        }

        catch (error) {

            statusLine.textContent =
                "Fullscreen is not supported.";

        }

    }
);


// 15. RESET SESSION

resetButton.addEventListener(
    "click",
    function () {

        if (isRunning) return;

        const confirmReset = confirm(
            "Are you sure you want to reset this session?"
        );

        if (!confirmReset) return;


        previousWinners = [];

        renderHistory();

        setStage("ready");

        winnerNumber.textContent = "---";

        statusLine.textContent =
            "Welcome to Red Sea University Graduation.";

        startButton.disabled = false;

        startButton.textContent = "START DRAW";

        document.body.classList.remove("celebrating");

    }
);


// 16. INITIALIZE SYSTEM

renderHistory();

setStage("ready");