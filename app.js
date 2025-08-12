// Application state
let app = {
    flexoes: { current: 0, goal: 20 },
    agachamentos: { current: 0, goal: 30 }
};

// Storage keys
const STORAGE_KEY = 'contador-exercicios-data';
const GOALS_KEY = 'contador-exercicios-goals';

// Wait for DOM to be fully loaded
document.addEventListener('DOMContentLoaded', function() {
    loadDataFromStorage();
    initApp();
});

function initApp() {
    // Set up all event listeners
    setupEventListeners();
    
    // Initial display update
    updateAllDisplays();
    
    // Update goal input fields with loaded values
    updateGoalInputs();
}

function setupEventListeners() {
    // Plus buttons
    document.getElementById('plus-flexoes').onclick = function() {
        incrementCounter('flexoes');
    };
    
    document.getElementById('plus-agachamentos').onclick = function() {
        incrementCounter('agachamentos');
    };
    
    // Minus buttons  
    document.getElementById('minus-flexoes').onclick = function() {
        decrementCounter('flexoes');
    };
    
    document.getElementById('minus-agachamentos').onclick = function() {
        decrementCounter('agachamentos');
    };
    
    // Goal setting button
    document.getElementById('definir-objetivos').onclick = function() {
        setNewGoals();
    };
    
    // Reset button
    document.getElementById('reset-dia').onclick = function() {
        resetCounters();
    };
    
    // Enter key for goal inputs
    document.getElementById('objetivo-flexoes').onkeypress = function(e) {
        if (e.key === 'Enter') {
            setNewGoals();
        }
    };
    
    document.getElementById('objetivo-agachamentos').onkeypress = function(e) {
        if (e.key === 'Enter') {
            setNewGoals();
        }
    };
}

function loadDataFromStorage() {
    try {
        // Load today's exercise data
        const today = getTodayString();
        const storedData = localStorage.getItem(STORAGE_KEY + '-' + today);
        
        if (storedData) {
            const parsedData = JSON.parse(storedData);
            app.flexoes.current = parsedData.flexoes || 0;
            app.agachamentos.current = parsedData.agachamentos || 0;
        }
        
        // Load goals (these persist across days)
        const storedGoals = localStorage.getItem(GOALS_KEY);
        if (storedGoals) {
            const parsedGoals = JSON.parse(storedGoals);
            app.flexoes.goal = parsedGoals.flexoes || 20;
            app.agachamentos.goal = parsedGoals.agachamentos || 30;
        }
        
        console.log('Dados carregados:', app);
    } catch (error) {
        console.log('Erro ao carregar dados:', error);
        // Keep default values if loading fails
    }
}

function saveDataToStorage() {
    try {
        const today = getTodayString();
        
        // Save today's exercise counts
        const exerciseData = {
            flexoes: app.flexoes.current,
            agachamentos: app.agachamentos.current,
            lastUpdated: new Date().toISOString()
        };
        localStorage.setItem(STORAGE_KEY + '-' + today, JSON.stringify(exerciseData));
        
        // Save goals
        const goalsData = {
            flexoes: app.flexoes.goal,
            agachamentos: app.agachamentos.goal
        };
        localStorage.setItem(GOALS_KEY, JSON.stringify(goalsData));
        
        console.log('Dados guardados:', exerciseData);
    } catch (error) {
        console.log('Erro ao guardar dados:', error);
    }
}

function getTodayString() {
    const today = new Date();
    return today.getFullYear() + '-' + 
           String(today.getMonth() + 1).padStart(2, '0') + '-' + 
           String(today.getDate()).padStart(2, '0');
}

function incrementCounter(exercise) {
    const wasCompleted = app[exercise].current >= app[exercise].goal;
    app[exercise].current++;
    updateAllDisplays();
    saveDataToStorage(); // Save after each increment
    
    // Show congratulations if goal just reached
    const isNowCompleted = app[exercise].current >= app[exercise].goal;
    if (!wasCompleted && isNowCompleted) {
        showCongratulations(exercise);
    }
}

function decrementCounter(exercise) {
    if (app[exercise].current > 0) {
        app[exercise].current--;
        updateAllDisplays();
        saveDataToStorage(); // Save after each decrement
        hideCongratulations(exercise);
    }
}

function setNewGoals() {
    const flexoesGoal = parseInt(document.getElementById('objetivo-flexoes').value);
    const agachamentosGoal = parseInt(document.getElementById('objetivo-agachamentos').value);
    
    if (flexoesGoal > 0) {
        app.flexoes.goal = flexoesGoal;
    }
    
    if (agachamentosGoal > 0) {
        app.agachamentos.goal = agachamentosGoal;
    }
    
    updateAllDisplays();
    saveDataToStorage(); // Save new goals
    
    // Show success message
    showTemporaryMessage('Objetivos atualizados com sucesso!', 'success');
    
    // Hide congratulations if goals changed and no longer met
    if (app.flexoes.current < app.flexoes.goal) {
        hideCongratulations('flexoes');
    }
    if (app.agachamentos.current < app.agachamentos.goal) {
        hideCongratulations('agachamentos');
    }
}

function updateGoalInputs() {
    document.getElementById('objetivo-flexoes').value = app.flexoes.goal;
    document.getElementById('objetivo-agachamentos').value = app.agachamentos.goal;
}

function resetCounters() {
    const message = 'Quer resetar apenas os contadores de hoje ou também apagar o histórico guardado?\n\n' +
                   'Clique OK para resetar apenas hoje\n' +
                   'Clique Cancelar para manter tudo como está';
    
    if (confirm(message)) {
        app.flexoes.current = 0;
        app.agachamentos.current = 0;
        updateAllDisplays();
        saveDataToStorage(); // Save the reset
        hideCongratulations('flexoes');
        hideCongratulations('agachamentos');
        
        showTemporaryMessage('Contadores de hoje resetados!', 'info');
    }
}

function clearAllData() {
    if (confirm('ATENÇÃO: Isto irá apagar TODOS os dados guardados (contadores e objetivos). Tem certeza?')) {
        // Clear all stored data
        const keys = Object.keys(localStorage);
        keys.forEach(key => {
            if (key.startsWith(STORAGE_KEY) || key === GOALS_KEY) {
                localStorage.removeItem(key);
            }
        });
        
        // Reset to default values
        app = {
            flexoes: { current: 0, goal: 20 },
            agachamentos: { current: 0, goal: 30 }
        };
        
        updateAllDisplays();
        updateGoalInputs();
        hideCongratulations('flexoes');
        hideCongratulations('agachamentos');
        
        showTemporaryMessage('Todos os dados foram apagados!', 'warning');
    }
}

function updateAllDisplays() {
    updateDisplay('flexoes');
    updateDisplay('agachamentos');
}

function updateDisplay(exercise) {
    const data = app[exercise];
    const percentage = Math.min(Math.round((data.current / data.goal) * 100), 100);
    
    // Update counter
    document.getElementById('contador-' + exercise).textContent = data.current;
    
    // Update goal display
    document.getElementById('objetivo-display-' + exercise).textContent = data.goal;
    
    // Update percentage
    document.getElementById('percentagem-' + exercise).textContent = percentage + '%';
    
    // Update progress bar
    const progressBar = document.getElementById('progresso-' + exercise);
    progressBar.style.width = Math.min(percentage, 100) + '%';
    
    // Update progress bar color class
    progressBar.className = 'progress-fill';
    if (percentage >= 100) {
        progressBar.classList.add('complete');
    } else if (percentage >= 67) {
        progressBar.classList.add('high');
    } else if (percentage >= 34) {
        progressBar.classList.add('medium');
    } else {
        progressBar.classList.add('low');
    }
    
    // Show congratulations if goal reached
    if (data.current >= data.goal) {
        showCongratulations(exercise);
    } else {
        hideCongratulations(exercise);
    }
}

function showCongratulations(exercise) {
    const congratsElement = document.getElementById('parabens-' + exercise);
    if (congratsElement) {
        congratsElement.classList.remove('hidden');
    }
}

function hideCongratulations(exercise) {
    const congratsElement = document.getElementById('parabens-' + exercise);
    if (congratsElement) {
        congratsElement.classList.add('hidden');
    }
}

function showTemporaryMessage(message, type = 'info') {
    // Create message element
    const messageDiv = document.createElement('div');
    messageDiv.className = `temporary-message temporary-message--${type}`;
    messageDiv.textContent = message;
    
    // Add styles
    messageDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#10b981' : type === 'warning' ? '#f59e0b' : '#3b82f6'};
        color: white;
        padding: 12px 20px;
        border-radius: 8px;
        font-weight: 500;
        box-shadow: 0 4px 20px rgba(0,0,0,0.15);
        z-index: 1000;
        animation: slideIn 0.3s ease-out;
    `;
    
    document.body.appendChild(messageDiv);
    
    // Remove after 3 seconds
    setTimeout(() => {
        messageDiv.style.animation = 'slideOut 0.3s ease-in';
        setTimeout(() => {
            if (messageDiv.parentNode) {
                messageDiv.parentNode.removeChild(messageDiv);
            }
        }, 300);
    }, 3000);
}

// Add CSS animations for messages
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;
document.head.appendChild(style);

// Optional: Add button to clear all data (for testing or if needed)
// Uncomment the next lines if you want a "Clear All Data" button
/*
document.addEventListener('DOMContentLoaded', function() {
    const resetSection = document.querySelector('.reset-section');
    const clearAllBtn = document.createElement('button');
    clearAllBtn.className = 'btn btn--danger';
    clearAllBtn.textContent = 'Apagar Todos os Dados';
    clearAllBtn.style.marginLeft = '10px';
    clearAllBtn.onclick = clearAllData;
    resetSection.appendChild(clearAllBtn);
});
*/
