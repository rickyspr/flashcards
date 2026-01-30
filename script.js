let currentCategory = [];
let activeDeck = [];
let currentCardIndex = 0;

// Element-referenser
const cardElement = document.getElementById('card');
const feedbackBtns = document.getElementById('feedback-controls');
const cardsLeftText = document.getElementById('cards-left');
const finishScreen = document.getElementById('finish-screen');
const homeScreen = document.getElementById('home-screen');
const trainingScreen = document.getElementById('training-screen');

/**
 * Laddar in kort från en extern textfil
 * Format i filen: Fråga;Svar
 */
async function startTraining(category) {
    try {
        // Försök hämta filen från mappen 'data'
        const response = await fetch(`data/${category}.txt`);
        
        if (!response.ok) {
            throw new Error(`Kunde inte hitta filen: data/${category}.txt`);
        }

        const text = await response.text();
        
        // Parsar textfilen
        currentCategory = text.split('\n')
            .map(line => line.trim())
            .filter(line => line.length > 0 && line.includes(';'))
            .map(line => {
                const parts = line.split(';');
                return {
                    q: parts[0].trim(),
                    a: parts[1].trim()
                };
            });

        if (currentCategory.length === 0) {
            alert("Filen verkar vara tom eller felformaterad. Använd formatet: Fråga;Svar");
            return;
        }

        // Byt vy
        homeScreen.style.display = 'none';
        trainingScreen.style.display = 'flex';
        
        resetRound();
    } catch (error) {
        console.error("Error:", error);
        alert("Ett fel uppstod: " + error.message + "\n\nSe till att du kör webbplatsen via en server (t.ex. Live Server i VS Code) annars blockerar webbläsaren filhämtning.");
    }
}

function goHome() {
    homeScreen.style.display = 'flex';
    trainingScreen.style.display = 'none';
    finishScreen.style.display = 'none';
}

function resetRound() {
    finishScreen.style.display = 'none';
    activeDeck = [...currentCategory];
    
    // Blanda om "Slump" är ikryssat
    if (document.getElementById('randomToggle').checked) {
        activeDeck.sort(() => Math.random() - 0.5);
    }
    
    currentCardIndex = 0;
    showNextCard();
}

function showNextCard() {
    // Återställ kortets position (flippa tillbaka)
    cardElement.classList.remove('flipped');
    feedbackBtns.style.visibility = 'hidden';
    
    cardsLeftText.innerText = activeDeck.length;

    if (activeDeck.length === 0) {
        finishScreen.style.display = 'flex';
        return;
    }

    updateCardDisplay();
}

function updateCardDisplay() {
    if (activeDeck.length === 0) return;
    
    const cardData = activeDeck[currentCardIndex];
    const startWithAnswer = document.getElementById('sideToggle').checked;

    // Sätt innehåll baserat på toggles
    const frontSide = startWithAnswer ? cardData.a : cardData.q;
    const backSide = startWithAnswer ? cardData.q : cardData.a;

    document.getElementById('frontText').innerHTML = frontSide;
    document.getElementById('backText').innerHTML = backSide;
    
    document.getElementById('frontLabel').innerText = startWithAnswer ? "Svar" : "Fråga";
    document.getElementById('backLabel').innerText = startWithAnswer ? "Fråga" : "Svar";

    // Rendera LaTeX
    renderMath();
}

function renderMath() {
    if (window.renderMathInElement) {
        renderMathInElement(document.body, {
            delimiters: [
                {left: '$$', right: '$$', display: true},
                {left: '$', right: '$', display: false}
            ],
            throwOnError: false
        });
    }
}

function handleFeedback(isRight) {
    if (isRight) {
        // Ta bort kortet om man hade rätt
        activeDeck.splice(currentCardIndex, 1);
    } else {
        // Gå till nästa kort i listan (men behåll det i decket)
        currentCardIndex++;
    }

    // Loopa tillbaka till början om vi gått igenom hela decket
    if (currentCardIndex >= activeDeck.length) {
        currentCardIndex = 0;
        // Blanda om igen om slump är valt för att undvika samma ordning varje varv
        if (document.getElementById('randomToggle').checked) {
            activeDeck.sort(() => Math.random() - 0.5);
        }
    }

    showNextCard();
}

// Flippa kortet vid klick
document.getElementById('cardContainer').addEventListener('click', () => {
    cardElement.classList.toggle('flipped');
    // Visa rätt/fel-knapparna efter första flippen
    feedbackBtns.style.visibility = 'visible';
});

// Stäng finish-screen om man klickar utanför (valfritt)
window.onclick = function(event) {
    if (event.target == finishScreen) {
        goHome();
    }
}

function openModal() {
    document.getElementById('custom-modal').style.display = "block";
}

function closeModal() {
    document.getElementById('custom-modal').style.display = "none";
}

function saveCustomSet() {
    const title = document.getElementById('custom-title').value.trim() || "Eget set";
    const data = document.getElementById('custom-data').value;
    
    // Parsar texten på samma sätt som filerna
    const lines = data.split('\n');
    const customCards = lines
        .map(line => line.trim())
        .filter(line => line.length > 0 && line.includes(';'))
        .map(line => {
            const parts = line.split(';');
            return { q: parts[0].trim(), a: parts[1].trim() };
        });

    if (customCards.length === 0) {
        alert("Du måste skriva minst ett kort i formatet: Fråga;Svar");
        return;
    }

    // Ladda in de nya korten direkt
    currentCategory = customCards;
    closeModal();
    
    // Gå till träningsvyn
    document.getElementById('home-screen').style.display = 'none';
    document.getElementById('training-screen').style.display = 'flex';
    resetRound();
}

// Stäng modal om man klickar utanför
window.onclick = function(event) {
    const modal = document.getElementById('custom-modal');
    if (event.target == modal) closeModal();
}