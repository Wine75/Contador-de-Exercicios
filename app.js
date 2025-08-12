// Application state
const app = {
    flexoes: { current: 0, goal: 20 },
    agachamentos: { current: 0, goal: 30 }
};

// Wait for DOM to be fully loaded
document.addEventListener('DOMContentLoaded', function() {
    initApp();
});

function initApp() {
    // Set up all event listeners
    setupEventListeners();
    
    // Initial display update
    updateAllDisplays();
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

function incrementCounter(exercise) {
    const wasCompleted = app[exercise].current >= app[exercise].goal;
    app[exercise].current++;
    updateAllDisplays();
    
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
    
    // Hide congratulations if goals changed and no longer met
    if (app.flexoes.current < app.flexoes.goal) {
        hideCongratulations('flexoes');
    }
    if (app.agachamentos.current < app.agachamentos.goal) {
        hideCongratulations('agachamentos');
    }
}

function resetCounters() {
    if (confirm('Tem certeza que quer resetar os contadores do dia?')) {
        app.flexoes.current = 0;
        app.agachamentos.current = 0;
        updateAllDisplays();
        hideCongratulations('flexoes');
        hideCongratulations('agachamentos');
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
