const API_URL = 'https://cataas.com/api/cats?tags=cute&skip=0&limit=10'; 
const CARD_STACK = document.getElementById('card-stack');
const SUMMARY_VIEW = document.getElementById('summary-view');
const LIKED_GRID = document.getElementById('liked-grid');
const SUMMARY_TEXT = document.getElementById('summary-text');
const MAIN_LAYOUT = document.getElementById('main-content'); // Linked to the main container

let cats = [];
let likedCats = [];
let currentIndex = 0;
let isAnimating = true;


async function init() {
    try {
        const response = await fetch(API_URL, {
            headers: { 'Accept': 'application/json' } 
        });        

        if (!response.ok) throw new Error('Network response was not ok');      

        const data = await response.json();    

        cats = data.filter(cat => cat._id || cat.id).slice(0, 10);    

        if (cats.length === 0) {
            CARD_STACK.innerHTML = "<p>No cats found. Please refresh to try again.</p>";
            return;
        }

        renderCards();

    } catch (error) {
        console.error("Error fetching cats:", error);
        CARD_STACK.innerHTML = `<p>Error loading cats.<br>Check console for details.</p>`;
    }
}

function renderCards() {
    CARD_STACK.innerHTML = ''; 
    
    cats.slice().reverse().forEach((cat, index) => {
        const realIndex = cats.length - 1 - index;
        if (realIndex < currentIndex) return;

        const catId = cat._id || cat.id; // Using your original catId logic
        const card = document.createElement('div');
        card.classList.add('card');
        card.style.backgroundImage = `url(https://cataas.com/cat/${catId})`;
        card.style.zIndex = 1000 - realIndex; 

        if (realIndex === currentIndex) {
            initSwipe(card);
        }

        CARD_STACK.appendChild(card);
    });
}

function initSwipe(card) {
    let startX = 0;
    let currentX = 0;
    let isDragging = false;

const startDrag = (x) => {
    if (card.dataset.swiped === 'true') return;
    isDragging = true;
    startX = x;
    currentX = x;
    card.style.transition = 'none';
};


    const moveDrag = (x) => {
        if (!isDragging) return;
        currentX = x;
        const deltaX = currentX - startX;
        const rotate = deltaX * 0.1;
        card.style.transform = `translateX(${deltaX}px) rotate(${rotate}deg)`;
    };

 const endDrag = () => {
    if (!isDragging) return;
    isDragging = false;

    // 🚫 Don't interfere if card already swiped
    if (card.dataset.swiped === 'true') return;

    const deltaX = currentX - startX;
    const threshold = 100;

    if (deltaX > threshold) {
        handleSwipe('right');
    } else if (deltaX < -threshold) {
        handleSwipe('left');
    } else {
        card.style.transition = 'transform 0.3s ease';
        card.style.transform = 'translateX(0) rotate(0)';
    }
};

    card.addEventListener('touchstart', (e) => startDrag(e.touches[0].clientX));
    card.addEventListener('touchmove', (e) => moveDrag(e.touches[0].clientX));
    card.addEventListener('touchend', endDrag);
    card.addEventListener('mousedown', (e) => startDrag(e.clientX));
  window.addEventListener('mousemove', (e) => moveDrag(e.clientX));
window.addEventListener('mouseup', endDrag);

}

function handleSwipe(direction) {
    const card = CARD_STACK.children[CARD_STACK.children.length - 1];
    if (!card) return;

    if (card.dataset.swiped === 'true') return;
    card.dataset.swiped = 'true';

    const translate = direction === 'right' ? 500 : -500;
    card.style.transition = 'transform 0.5s ease';
    card.style.transform = `translateX(${translate}px) rotate(${translate * 0.1}deg)`;

    if (direction === 'right') {
        likedCats.push(cats[currentIndex]);
    }

    setTimeout(() => {
        card.remove();
        currentIndex++;

        if (currentIndex >= cats.length) {
            showSummary();
        } else {
            const newTopCard = CARD_STACK.children[CARD_STACK.children.length - 1];
            if (newTopCard) initSwipe(newTopCard);
        }
    }, 300);
}


function showSummary() {
    if (MAIN_LAYOUT) MAIN_LAYOUT.classList.add('hidden');

    SUMMARY_VIEW.classList.remove('hidden');
    SUMMARY_TEXT.textContent = `You liked ${likedCats.length} out of ${cats.length} cats!`;

    LIKED_GRID.innerHTML = '';

    likedCats.forEach(cat => {
        const catId = cat._id || cat.id;
        const img = document.createElement('img');
        img.src = `https://cataas.com/cat/${catId}`;
        LIKED_GRID.appendChild(img);
    });
}


document.getElementById('btn-like').onclick = () => handleSwipe('right');
document.getElementById('btn-dislike').onclick = () => handleSwipe('left');

init();