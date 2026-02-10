// Game State
let currentStage = 0;
let quizScore = 0;
let memoryMoves = 0;
let memoryTimer = 0;
let timerInterval = null;
let clueIndex = 0;
let storyProgress = 0;

// Quiz Data
const quizQuestions = [
    {
        question: "What's Sabari's favorite type of food?",
        options: ["Pizza", "Biryani", "Pasta", "Sushi"],
        correct: 1
    },
    {
        question: "What does Sabari enjoy doing in his free time?",
        options: ["Gaming", "Music", "Cooking", "Painting"],
        correct: 1
    },
    {
        question: "What's Sabari's go-to movie genre?",
        options: ["Horror", "Feel Good", "Action", "Romance"],
        correct: 1
    },
    {
        question: "What's Sabari's favorite season?",
        options: ["Summer", "Winter", "Monsoon", "Spring"],
        correct: 1
    },
    {
        question: "What's Sabari's dream travel destination?",
        options: ["Paris", "Tokyo", "New York", "Maldives"],
        correct: 2
    },
    {
        question: "What's Sabari's favorite city in India?",
        options: ["Mumbai", "Bangalore", "Delhi", "Kochi"],
        correct: 1
    },
    {
        question: "Which place in Tirur has cute girls?",
        options: ["Pachattri", "Chamravattam", "Purathur", "Alathiyur"],
        correct: 0
    },
    {
        question: "Which keertanam is Gayu's favourite that Sabari sings?",
        options: ["Mahaganapati", "Manavyalghim", "Thaaye Yesodha"],
        correct: 0
    }
];

// Memory Game Data (using emojis)
const memoryItems = ['🎮', '🎵', '🍕', '⚽', '🎬', '📚', '🎨', '✈️'];
let memoryCards = [...memoryItems, ...memoryItems].sort(() => Math.random() - 0.5);
let flippedCards = [];
let matchedPairs = 0;

// Treasure Hunt Clues
const treasureClues = [
    {
        clue: "Which color shirt/t-shirt did I wear while going to Kozhikode?",
        answer: "orange"
    },
    {
        clue: "What did we eat at Dyu Art Cafe for the first time?",
        answer: "spaghetti pasta"
    },
    {
        clue: "Which dance of yours do I love the most? (Hint: Starts with 'N')",
        answer: "nagavalli"
    },
    {
        clue: "From where did we eat cheesecake for the first time?",
        answer: "kebapci"
    }
];

// Story Data
const storyNodes = {
    start: {
        text: "You wake up on a mysterious island. The sun is setting, and you see two paths ahead.",
        choices: [
            { text: "Take the path through the forest", next: "forest" },
            { text: "Take the path along the beach", next: "beach" }
        ]
    },
    forest: {
        text: "The forest is dark and mysterious. You hear strange sounds. Suddenly, you find a glowing crystal!",
        choices: [
            { text: "Pick up the crystal", next: "crystal" },
            { text: "Leave it and continue walking", next: "continue" }
        ]
    },
    beach: {
        text: "The beach is beautiful. You find a bottle with a message inside!",
        choices: [
            { text: "Read the message", next: "message" },
            { text: "Keep walking along the shore", next: "shore" }
        ]
    },
    crystal: {
        text: "The crystal shows you a vision of a hidden treasure nearby. You found the secret location!",
        choices: [
            { text: "Continue to final challenge", next: "end" }
        ]
    },
    continue: {
        text: "You walk deeper into the forest and discover an ancient temple with mysterious symbols.",
        choices: [
            { text: "Continue to final challenge", next: "end" }
        ]
    },
    message: {
        text: "The message says: 'The real treasure is the adventure itself!' You feel enlightened.",
        choices: [
            { text: "Continue to final challenge", next: "end" }
        ]
    },
    shore: {
        text: "You find beautiful seashells and enjoy the peaceful waves. What a perfect moment!",
        choices: [
            { text: "Continue to final challenge", next: "end" }
        ]
    }
};

// Final Puzzle
const finalPuzzle = {
    scrambled: "Y O U  A R E  A W E S O M E".split('').sort(() => Math.random() - 0.5).join(''),
    answer: "you are awesome"
};

// Initialize Game
function startGame() {
    switchScreen('stage1Screen');
    currentStage = 1;
    updateProgress();
    initQuiz();
}

// Screen Management
function switchScreen(screenId) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    document.getElementById(screenId).classList.add('active');
}

// Progress Management
function updateProgress() {
    const progress = (currentStage / 5) * 100;
    document.getElementById('progressBar').style.width = progress + '%';
    document.getElementById('progressText').textContent = `Stage ${currentStage}/5`;
}

// ========== STAGE 1: QUIZ GAME ==========
function initQuiz() {
    const container = document.getElementById('quizContainer');
    container.innerHTML = '';

    quizQuestions.forEach((q, index) => {
        const questionDiv = document.createElement('div');
        questionDiv.className = 'quiz-question';
        questionDiv.innerHTML = `
            <div class="question-text">${index + 1}. ${q.question}</div>
            <div class="quiz-options">
                ${q.options.map((option, i) => `
                    <div class="quiz-option" onclick="selectAnswer(${index}, ${i})">${option}</div>
                `).join('')}
            </div>
        `;
        container.appendChild(questionDiv);
    });
}

function selectAnswer(questionIndex, answerIndex) {
    const question = document.querySelectorAll('.quiz-question')[questionIndex];
    const options = question.querySelectorAll('.quiz-option');
    const correctIndex = quizQuestions[questionIndex].correct;

    question.classList.add('answered');

    if (answerIndex === correctIndex) {
        options[answerIndex].classList.add('correct');
        quizScore++;
    } else {
        options[answerIndex].classList.add('wrong');
        options[correctIndex].classList.add('correct');
    }

    document.getElementById('quizScore').textContent = `Score: ${quizScore}/8`;

    // Check if all questions answered
    if (document.querySelectorAll('.quiz-question.answered').length === quizQuestions.length) {
        setTimeout(() => {
            currentStage = 2;
            updateProgress();
            switchScreen('stage2Screen');
            initMemoryGame();
        }, 1500);
    }
}

// ========== STAGE 2: MEMORY GAME ==========
function initMemoryGame() {
    const container = document.getElementById('memoryGame');
    container.innerHTML = '';
    memoryMoves = 0;
    memoryTimer = 0;
    matchedPairs = 0;

    // Start timer
    timerInterval = setInterval(() => {
        memoryTimer++;
        document.getElementById('timerCount').textContent = `Time: ${memoryTimer}s`;
    }, 1000);

    memoryCards.forEach((item, index) => {
        const card = document.createElement('div');
        card.className = 'memory-card';
        card.innerHTML = `
            <div class="card-front">?</div>
            <div class="card-back">${item}</div>
        `;
        card.onclick = () => flipCard(card, index, item);
        container.appendChild(card);
    });
}

function flipCard(card, index, item) {
    if (flippedCards.length === 2 || card.classList.contains('flipped')) return;

    card.classList.add('flipped');
    flippedCards.push({ card, item, index });

    if (flippedCards.length === 2) {
        memoryMoves++;
        document.getElementById('movesCount').textContent = `Moves: ${memoryMoves}`;

        setTimeout(() => {
            if (flippedCards[0].item === flippedCards[1].item && flippedCards[0].index !== flippedCards[1].index) {
                flippedCards.forEach(f => f.card.classList.add('matched'));
                matchedPairs++;

                if (matchedPairs === memoryItems.length) {
                    clearInterval(timerInterval);
                    setTimeout(() => {
                        currentStage = 3;
                        updateProgress();
                        switchScreen('stage3Screen');
                        initTreasureHunt();
                    }, 1000);
                }
            } else {
                flippedCards.forEach(f => f.card.classList.remove('flipped'));
            }
            flippedCards = [];
        }, 1000);
    }
}

// ========== STAGE 3: TREASURE HUNT ==========
function initTreasureHunt() {
    clueIndex = 0;
    showClue();
}

function showClue() {
    document.getElementById('clueProgress').textContent = `Clue ${clueIndex + 1}/4`;
    document.getElementById('clueText').textContent = treasureClues[clueIndex].clue;
    document.getElementById('clueInput').value = '';
}

function checkClue() {
    const input = document.getElementById('clueInput').value.toLowerCase().trim();
    const answer = treasureClues[clueIndex].answer.toLowerCase();

    // Special handling for pasta question to accept spelling variations
    let isCorrect = false;
    if (clueIndex === 1) {
        // Pasta question - accept "spagatti" or "spaghetti"
        isCorrect = input.includes('pasta') || input.includes('spagatti') || input.includes('spaghetti');
    } else {
        isCorrect = input === answer;
    }

    if (isCorrect) {
        clueIndex++;
        if (clueIndex < treasureClues.length) {
            showClue();
        } else {
            setTimeout(() => {
                currentStage = 4;
                updateProgress();
                switchScreen('stage4Screen');
                initStory();
            }, 500);
        }
    } else {
        const inputBox = document.getElementById('clueInput');
        inputBox.style.borderColor = '#f5576c';
        setTimeout(() => {
            inputBox.style.borderColor = '';
        }, 500);
    }
}

// ========== STAGE 4: CHOOSE YOUR ADVENTURE ==========
function initStory() {
    showStoryNode('start');
}

function showStoryNode(nodeKey) {
    const node = storyNodes[nodeKey];
    document.getElementById('storyText').textContent = node.text;

    const choicesContainer = document.getElementById('storyChoices');
    choicesContainer.innerHTML = '';

    node.choices.forEach(choice => {
        const button = document.createElement('div');
        button.className = 'story-choice';
        button.textContent = choice.text;
        button.onclick = () => {
            if (choice.next === 'end') {
                setTimeout(() => {
                    currentStage = 5;
                    updateProgress();
                    switchScreen('stage5Screen');
                    initFinalPuzzle();
                }, 500);
            } else {
                showStoryNode(choice.next);
            }
        };
        choicesContainer.appendChild(button);
    });
}

// ========== STAGE 5: FINAL PUZZLE ==========
function initFinalPuzzle() {
    document.getElementById('wordScramble').textContent = finalPuzzle.scrambled;
    document.getElementById('puzzleInput').value = '';
}

function checkPuzzle() {
    const input = document.getElementById('puzzleInput').value.toLowerCase().trim();

    if (input === finalPuzzle.answer) {
        currentStage = 5;
        updateProgress();
        setTimeout(() => {
            switchScreen('finalScreen');
            createConfetti();
        }, 500);
    } else {
        const inputBox = document.getElementById('puzzleInput');
        inputBox.style.borderColor = '#f5576c';
        setTimeout(() => {
            inputBox.style.borderColor = '';
        }, 500);
    }
}

// ========== CONFETTI EFFECT ==========
function createConfetti() {
    const container = document.getElementById('confettiContainer');
    const colors = ['#667eea', '#764ba2', '#f093fb', '#f5576c', '#43e97b', '#4facfe'];

    for (let i = 0; i < 100; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti';
        confetti.style.left = Math.random() * 100 + '%';
        confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.animationDelay = Math.random() * 3 + 's';
        confetti.style.animationDuration = (Math.random() * 2 + 2) + 's';
        container.appendChild(confetti);
    }

    // Set up the No button to run away - make it unclickable!
    const noBtn = document.getElementById('noBtn');
    noBtn.addEventListener('mouseover', moveNoButton);
    noBtn.addEventListener('mouseenter', moveNoButton);
    noBtn.addEventListener('click', (e) => {
        e.preventDefault();
        moveNoButton();
    });
}

// ========== VALENTINE QUESTION ==========
function moveNoButton() {
    const noBtn = document.getElementById('noBtn');
    const container = document.querySelector('.valentine-buttons');

    // Get container dimensions
    const containerRect = container.getBoundingClientRect();
    const btnRect = noBtn.getBoundingClientRect();

    // Calculate random position - larger range to make it harder
    const maxX = containerRect.width * 1.5;
    const maxY = containerRect.height * 1.5;

    const randomX = (Math.random() * maxX) - maxX / 2;
    const randomY = (Math.random() * maxY) - maxY / 2;

    // Move the button far away
    noBtn.style.left = randomX + 'px';
    noBtn.style.top = randomY + 'px';

    // Disable pointer events briefly so it can't be clicked
    noBtn.style.pointerEvents = 'none';
    setTimeout(() => {
        noBtn.style.pointerEvents = 'auto';
    }, 100);
}

function clickYes() {
    // Hide the valentine question
    document.getElementById('valentineQuestion').style.display = 'none';

    // Show the love message
    const loveMessage = document.getElementById('loveMessage');
    loveMessage.style.display = 'block';

    // Add more confetti
    createConfetti();
}
