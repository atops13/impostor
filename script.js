console.log('Juego Impostor Inicializado');

// ==========================================
// STATE MANAGEMENT
// ==========================================
const state = {
    players: [], // { name: "Player 1", role: "innocent" | "impostor", word: "..." }
    impostorCount: 1,
    currentPlayerIndex: 0,
    categories: ['Animales', 'Colores', 'Artículos Diarios', 'Muebles', 'Comida', 'Utensilios', 'Herramientas', 'Lugares'],
    words: {
        'Animales': ['León', 'Elefante', 'Jirafa', 'Tigre', 'Mono', 'Delfín', 'Águila', 'Tiburón', 'Perro', 'Gato', 'Caballo', 'Vaca', 'Cebra', 'Pingüino', 'Serpiente', 'Oso', 'Lobo', 'Zorro', 'Conejo', 'Tortuga'],
        'Colores': ['Rojo', 'Azul', 'Verde', 'Amarillo', 'Rosa', 'Naranja', 'Morado', 'Marrón', 'Gris', 'Negro', 'Blanco', 'Turquesa', 'Violeta', 'Dorado', 'Plateado', 'Beige'],
        'Artículos Diarios': ['Llaves', 'Cartera', 'Mochila', 'Reloj', 'Gafas', 'Teléfono', 'Paraguas', 'Cinturón', 'Monedas', 'Cepillo', 'Espejo', 'Peine', 'Libreta', 'Bolígrafo', 'Pañuelos', 'Mascarilla'],
        'Muebles': ['Silla', 'Mesa', 'Sofá', 'Cama', 'Armario', 'Estantería', 'Escritorio', 'Mesita de noche', 'Sillón', 'Cómoda', 'Librería', 'Banco', 'Taburete', 'Vitrina'],
        'Comida': ['Pizza', 'Hamburguesa', 'Sushi', 'Tacos', 'Paella', 'Helado', 'Chocolate', 'Ensalada', 'Espaguetis', 'Manzana', 'Plátano', 'Pollo', 'Huevo', 'Arroz', 'Pan', 'Queso', 'Filete', 'Sopa', 'Tarta'],
        'Utensilios': ['Cuchara', 'Tenedor', 'Cuchillo', 'Plato', 'Vaso', 'Sartén', 'Olla', 'Taza', 'Cucharón', 'Espátula', 'Sacacorchos', 'Abridor', 'Colador', 'Rallador', 'Bandeja'],
        'Herramientas': ['Martillo', 'Destornillador', 'Alicates', 'Sierra', 'Taladro', 'Llave inglesa', 'Nivel', 'Cinta métrica', 'Tornillo', 'Clavo', 'Lija', 'Pincel', 'Rodillo', 'Cincel'],
        'Lugares': ['Playa', 'Montaña', 'Cine', 'Hospital', 'Escuela', 'Aeropuerto', 'Restaurante', 'Parque', 'Museo', 'Biblioteca', 'Zoo', 'Estadio', 'Supermercado', 'Farmacia', 'Iglesia', 'Hotel', 'Bosque', 'Río', 'Desierto', 'Isla']
    },
    currentWord: '',
    currentCategory: '',
    gameActive: false
};

// ==========================================
// DOM ELEMENTS
// ==========================================
const DOM = {
    screens: {
        setup: document.getElementById('setup-screen'),
        pass: document.getElementById('pass-screen'),
        reveal: document.getElementById('reveal-screen'),
        end: document.getElementById('end-screen')
    },
    inputs: {
        playerCount: document.getElementById('player-count'),
        impostorCount: document.getElementById('impostor-count'),
        namesContainer: document.getElementById('player-names-container')
    },
    buttons: {
        start: document.getElementById('start-btn'),
        reveal: document.getElementById('reveal-btn'),
        hide: document.getElementById('hide-btn'),
        restart: document.getElementById('restart-btn')
    },
    display: {
        currentPlayerName: document.getElementById('current-player-name'),
        secretCard: document.getElementById('secret-card'),
        secretWord: document.getElementById('secret-word')
    },
    gallery: {
        modal: document.getElementById('gallery-modal'),
        container: document.getElementById('gallery-container'),
        showBtn: document.getElementById('show-words-btn'),
        closeBtn: document.getElementById('close-gallery-btn')
    }
};

// ==========================================
// INITIALIZATION & EVENT LISTENERS
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    // Initial render of player inputs
    renderPlayerInputs(DOM.inputs.playerCount.value);

    // Listeners for setup changes
    DOM.inputs.playerCount.addEventListener('input', (e) => {
        let count = parseInt(e.target.value);
        if (count < 3) count = 3;
        if (count > 20) count = 20;
        renderPlayerInputs(count);
        validateImpostorCount();
    });

    DOM.inputs.impostorCount.addEventListener('input', validateImpostorCount);

    // Game Flow Listeners
    DOM.buttons.start.addEventListener('click', startGame);
    DOM.buttons.reveal.addEventListener('click', showSecret);
    DOM.buttons.hide.addEventListener('click', finishTurn);
    DOM.buttons.restart.addEventListener('click', () => {
        showScreen('setup');
    });

    // Gallery Listeners
    DOM.gallery.showBtn.addEventListener('click', () => {
        renderWordGallery();
        DOM.gallery.modal.classList.remove('hidden');
    });

    DOM.gallery.closeBtn.addEventListener('click', () => {
        DOM.gallery.modal.classList.add('hidden');
    });

    // Close modal on outside click
    DOM.gallery.modal.addEventListener('click', (e) => {
        if (e.target === DOM.gallery.modal) {
            DOM.gallery.modal.classList.add('hidden');
        }
    });
});

function renderWordGallery() {
    const container = DOM.gallery.container;
    container.innerHTML = '';

    state.categories.forEach(category => {
        const section = document.createElement('div');
        section.className = 'gallery-section';

        const h4 = document.createElement('h4');
        h4.textContent = category;
        section.appendChild(h4);

        const wordsDiv = document.createElement('div');
        wordsDiv.className = 'gallery-words';

        state.words[category].forEach(word => {
            const span = document.createElement('span');
            span.className = 'word-tag';
            span.textContent = word;
            wordsDiv.appendChild(span);
        });

        section.appendChild(wordsDiv);
        container.appendChild(section);
    });
}

function renderPlayerInputs(count) {
    const container = DOM.inputs.namesContainer;

    // Check if we have existing inputs to preserve names (if increasing count)
    // Or if we are just initializing.
    // Simplifying: If the number of inputs matches 'count' roughly, we might want to keep values.
    // However, simplest "Keep Names" approach is: don't wipe if we don't have to.
    // But 'count' comes from input.
    // Let's just implement a smart update

    const currentInputs = Array.from(container.querySelectorAll('.player-name-input'));
    const currentValues = currentInputs.map(i => i.value);

    container.innerHTML = ''; // Clear existing

    for (let i = 1; i <= count; i++) {
        const div = document.createElement('div');
        div.className = 'input-group';

        let val = `Jugador ${i}`;
        if (i <= currentValues.length) {
            val = currentValues[i - 1];
        }

        div.innerHTML = `
            <input type="text" class="player-name-input" placeholder="Nombre Jugador ${i}" value="${val}">
        `;
        container.appendChild(div);
    }
}

function validateImpostorCount() {
    const playerCount = parseInt(DOM.inputs.playerCount.value);
    let impostorCount = parseInt(DOM.inputs.impostorCount.value);
    const maxImpostors = Math.floor(playerCount / 2);

    if (impostorCount < 1) impostorCount = 1;
    if (impostorCount > maxImpostors) impostorCount = maxImpostors;

    DOM.inputs.impostorCount.value = impostorCount;
}

// ==========================================
// GAME LOGIC
// ==========================================
function startGame() {
    // 1. Collect Players
    const nameInputs = document.querySelectorAll('.player-name-input');
    const playerNames = Array.from(nameInputs).map(input => input.value.trim() || input.placeholder);
    const playerCount = playerNames.length;
    const impostorCount = parseInt(DOM.inputs.impostorCount.value);

    // 2. Select Word
    const category = state.categories[Math.floor(Math.random() * state.categories.length)];
    const wordsInCategory = state.words[category];
    state.currentWord = wordsInCategory[Math.floor(Math.random() * wordsInCategory.length)];
    state.currentCategory = category;

    // 3. Assign Roles
    state.players = playerNames.map(name => ({
        name: name,
        role: 'innocent',
        word: state.currentWord
    }));

    // Randomize Impostors
    let assignedImpostors = 0;
    while (assignedImpostors < impostorCount) {
        const randomIndex = Math.floor(Math.random() * playerCount);
        if (state.players[randomIndex].role === 'innocent') {
            state.players[randomIndex].role = 'impostor';
            state.players[randomIndex].word = 'IMPOSTOR';
            assignedImpostors++;
        }
    }

    // 4. Reset State and Switch Screen
    state.currentPlayerIndex = 0;
    state.gameActive = true;

    // Scramble player order for passing turn? No, keep input order is better for passing phone physically.

    showScreen('pass');
    updatePassScreen();
}

function updatePassScreen() {
    const currentPlayer = state.players[state.currentPlayerIndex];
    DOM.display.currentPlayerName.textContent = currentPlayer.name;
    DOM.display.currentPlayerName.style.color = 'var(--accent)';
}

function showSecret() {
    const currentPlayer = state.players[state.currentPlayerIndex];

    // Update content
    DOM.display.secretWord.textContent = currentPlayer.word;

    // Styling based on role
    if (currentPlayer.role === 'impostor') {
        DOM.display.secretWord.className = 'impostor-reveal';
        DOM.display.secretCard.style.border = '2px solid var(--impostor-red)';
    } else {
        DOM.display.secretWord.className = 'innocent-reveal';
        DOM.display.secretCard.style.border = '2px solid var(--accent)';
    }

    showScreen('reveal');
}

function finishTurn() {
    // Hide secret immediately
    DOM.display.secretWord.textContent = '...';
    DOM.display.secretCard.style.border = '1px solid rgba(255,255,255,0.05)';

    state.currentPlayerIndex++;

    if (state.currentPlayerIndex < state.players.length) {
        // Next player
        updatePassScreen();
        showScreen('pass');
    } else {
        // End of round (Distribution phase done)
        showEndDistribution();
    }
}

function showEndDistribution() {
    showScreen('end');
}


// ==========================================
// UTILS
// ==========================================
function showScreen(screenName) {
    // Hide all
    Object.values(DOM.screens).forEach(s => {
        s.classList.add('hidden');
        s.classList.remove('active');
    });

    // Show target
    if (DOM.screens[screenName]) {
        DOM.screens[screenName].classList.remove('hidden');
        // Small delay to allow display:block to apply before opacity transition
        setTimeout(() => {
            DOM.screens[screenName].classList.add('active');
        }, 10);
    }
}

