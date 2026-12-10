
const defaultCards = [
    {
        question: "What does HTML stand for?",
        answer: "HyperText Markup Language"
    },
    {
        question: "What does CSS stand for?",
        answer: "Cascading Style Sheets"
    },
    {
        question: "What is JavaScript used for?",
        answer: "JavaScript adds interactivity and dynamic behavior to web pages."
    }
];

// Load saved flashcards or use the default cards.
function loadCards() {
    try {
        const savedCards = localStorage.getItem("flashcards");

        if (savedCards !== null) {
            const parsedCards = JSON.parse(savedCards);

            if (Array.isArray(parsedCards)) {
                return parsedCards;
            }
        }
    } catch (error) {
        console.error("Could not load flashcards:", error);
    }

    return defaultCards.map(card => ({ ...card }));
}

let cards = loadCards();
let currentIndex = 0;
let isAnswerVisible = false;
let editingIndex = null;

// Connect JavaScript to the HTML elements.
const questionElement = document.getElementById("question");
const answerElement = document.getElementById("answer");
const cardLabel = document.getElementById("cardLabel");
const cardCount = document.getElementById("cardCount");
const progressText = document.getElementById("progressText");
const progressFill = document.getElementById("progressFill");

const showAnswerBtn = document.getElementById("showAnswerBtn");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");

const cardForm = document.getElementById("cardForm");
const questionInput = document.getElementById("questionInput");
const answerInput = document.getElementById("answerInput");
const saveBtn = document.getElementById("saveBtn");
const cancelBtn = document.getElementById("cancelBtn");
const cardList = document.getElementById("cardList");

// Display the current flashcard.
function renderCard() {
    const hasCards = cards.length > 0;

    if (!hasCards) {
        questionElement.textContent = "No flashcards yet!";
        answerElement.textContent = "";
        answerElement.hidden = true;
        cardLabel.textContent = "EMPTY";
        cardCount.textContent = "0 cards";
        progressText.textContent = "0% completed";
        progressFill.style.width = "0%";
        showAnswerBtn.disabled = true;
        prevBtn.disabled = true;
        nextBtn.disabled = true;
        showAnswerBtn.textContent = "Show Answer";
        return;
    }

    currentIndex = Math.max(0, Math.min(currentIndex, cards.length - 1));

    const card = cards[currentIndex];

    questionElement.textContent = card.question;
    answerElement.textContent = card.answer;

    answerElement.hidden = !isAnswerVisible;
    cardLabel.textContent = isAnswerVisible ? "ANSWER" : "QUESTION";

    cardCount.textContent = `Card ${currentIndex + 1} of ${cards.length}`;
    progressText.textContent =
        `${Math.round(((currentIndex + 1) / cards.length) * 100)}% through deck`;

    progressFill.style.width =
        `${((currentIndex + 1) / cards.length) * 100}%`;

    showAnswerBtn.textContent =
        isAnswerVisible ? "Hide Answer" : "Show Answer";

    showAnswerBtn.disabled = false;
    prevBtn.disabled = currentIndex === 0;
    nextBtn.disabled = currentIndex === cards.length - 1;
}

// Show or hide the answer.
showAnswerBtn.addEventListener("click", () => {
    isAnswerVisible = !isAnswerVisible;
    renderCard();
});

// Go to the previous card.
prevBtn.addEventListener("click", () => {
    if (currentIndex > 0) {
        currentIndex--;
        isAnswerVisible = false;
        renderCard();
    }
});

// Go to the next card.
nextBtn.addEventListener("click", () => {
    if (currentIndex < cards.length - 1) {
        currentIndex++;
        isAnswerVisible = false;
        renderCard();
    }
});

// Add a new flashcard or save changes to an existing one.
cardForm.addEventListener("submit", event => {
    event.preventDefault();

    const question = questionInput.value.trim();
    const answer = answerInput.value.trim();

    if (!question || !answer) {
        alert("Please enter both a question and an answer.");
        return;
    }

    if (editingIndex !== null) {
        cards[editingIndex] = { question, answer };
        currentIndex = editingIndex;
    } else {
        cards.push({ question, answer });
        currentIndex = cards.length - 1;
    }

    saveCards();
    resetForm();
    isAnswerVisible = false;
    renderCard();
    renderCardList();
});

// Save flashcards in the browser.
function saveCards() {
    try {
        localStorage.setItem("flashcards", JSON.stringify(cards));
    } catch (error) {
        alert("Could not save cards in this browser.");
    }
}

// Display the list of flashcards.
function renderCardList() {
    cardList.replaceChildren();

    if (cards.length === 0) {
        const message = document.createElement("p");
        message.className = "empty";
        message.textContent = "No flashcards available. Add one above!";
        cardList.appendChild(message);
        return;
    }

    cards.forEach((card, index) => {
        const item = document.createElement("div");
        item.className = "card-item";

        const question = document.createElement("p");
        question.textContent = `${index + 1}. ${card.question}`;

        const actions = document.createElement("div");
        actions.className = "card-actions";

        const editBtn = document.createElement("button");
        editBtn.textContent = "Edit";
        editBtn.addEventListener("click", () => editCard(index));

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.className = "delete-btn";
        deleteBtn.addEventListener("click", () => deleteCard(index));

        actions.append(editBtn, deleteBtn);
        item.append(question, actions);
        cardList.appendChild(item);
    });
}

// Load a flashcard into the form for editing.
function editCard(index) {
    editingIndex = index;

    questionInput.value = cards[index].question;
    answerInput.value = cards[index].answer;

    saveBtn.textContent = "Save Changes";
    cancelBtn.hidden = false;

    cardForm.scrollIntoView({ behavior: "smooth", block: "start" });
}

// Delete a flashcard.
function deleteCard(index) {
    const confirmed = confirm("Are you sure you want to delete this flashcard?");

    if (!confirmed) return;

    cards.splice(index, 1);

    if (editingIndex === index) {
        resetForm();
    } else if (editingIndex !== null && editingIndex > index) {
        editingIndex--;
    }

    if (currentIndex > index) {
        currentIndex--;
    }

    currentIndex = Math.max(0, Math.min(currentIndex, cards.length - 1));
    isAnswerVisible = false;

    saveCards();
    renderCard();
    renderCardList();
}

// Clear the form and return to Add mode.
function resetForm() {
    cardForm.reset();
    editingIndex = null;

    saveBtn.textContent = "Add Flashcard";
    cancelBtn.hidden = true;
}

cancelBtn.addEventListener("click", resetForm);

// Display the first flashcard when the app opens.
renderCard();
renderCardList();
