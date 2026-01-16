/**
 * Calculator Application
 * A fully functional calculator built with vanilla JavaScript
 * Handles basic arithmetic operations without using eval()
 */

// Calculator State
const calculator = {
    display: '0',
    previousValue: null,
    operator: null,
    waitingForNewValue: false
};

// DOM Elements
const displayElement = document.getElementById('display');
const buttons = document.querySelectorAll('.btn');

/**
 * Update the display screen
 */
function updateDisplay() {
    displayElement.textContent = calculator.display;
    displayElement.classList.add('updated');
    setTimeout(() => {
        displayElement.classList.remove('updated');
    }, 200);
}

/**
 * Format number for display (handle large numbers and decimals)
 */
function formatDisplay(value) {
    if (value === null || value === undefined) return '0';
    
    // Convert to string
    let str = value.toString();
    
    // Handle very large numbers
    if (str.length > 12) {
        // Use scientific notation for very large numbers
        const num = parseFloat(str);
        if (Math.abs(num) > 1e12 || (Math.abs(num) < 1e-6 && num !== 0)) {
            return num.toExponential(6);
        }
        // Truncate decimal places for large numbers
        return parseFloat(str).toFixed(8).replace(/\.?0+$/, '');
    }
    
    // Remove trailing zeros for decimals
    if (str.includes('.')) {
        str = str.replace(/\.?0+$/, '');
    }
    
    return str;
}

/**
 * Clear all calculator state
 */
function clearAll() {
    calculator.display = '0';
    calculator.previousValue = null;
    calculator.operator = null;
    calculator.waitingForNewValue = false;
    updateDisplay();
    removeActiveOperator();
}

/**
 * Delete the last character (backspace)
 */
function deleteLast() {
    if (calculator.display.length === 1) {
        calculator.display = '0';
    } else {
        calculator.display = calculator.display.slice(0, -1);
    }
    updateDisplay();
}

/**
 * Handle number input
 */
function inputNumber(number) {
    if (calculator.waitingForNewValue) {
        calculator.display = number;
        calculator.waitingForNewValue = false;
    } else {
        // Prevent multiple decimal points
        if (number === '.' && calculator.display.includes('.')) {
            return;
        }
        
        // Replace '0' with new number (unless it's a decimal)
        if (calculator.display === '0' && number !== '.') {
            calculator.display = number;
        } else {
            calculator.display += number;
        }
    }
    updateDisplay();
}

/**
 * Handle operator input
 */
function inputOperator(nextOperator) {
    const inputValue = parseFloat(calculator.display);
    
    // Remove active state from all operators
    removeActiveOperator();
    
    // If there's a previous operator and we're not waiting for a new value
    if (calculator.previousValue !== null && !calculator.waitingForNewValue) {
        // Calculate the result
        const result = calculate();
        calculator.display = formatDisplay(result);
        calculator.previousValue = result;
    } else {
        calculator.previousValue = inputValue;
    }
    
    calculator.waitingForNewValue = true;
    calculator.operator = nextOperator;
    
    // Add active state to clicked operator
    const operatorButtons = document.querySelectorAll(`[data-operator="${nextOperator}"]`);
    operatorButtons.forEach(btn => btn.classList.add('active'));
    
    updateDisplay();
}

/**
 * Perform calculation based on operator
 */
function calculate() {
    const currentValue = parseFloat(calculator.display);
    const previousValue = calculator.previousValue;
    
    if (previousValue === null) {
        return currentValue;
    }
    
    switch (calculator.operator) {
        case '+':
            return previousValue + currentValue;
        case '-':
            return previousValue - currentValue;
        case '×':
            return previousValue * currentValue;
        case '÷':
            // Handle division by zero
            if (currentValue === 0) {
                alert('Cannot divide by zero!');
                clearAll();
                return 0;
            }
            return previousValue / currentValue;
        default:
            return currentValue;
    }
}

/**
 * Handle equals button
 */
function performCalculation() {
    if (calculator.operator && calculator.previousValue !== null) {
        const result = calculate();
        calculator.display = formatDisplay(result);
        calculator.previousValue = null;
        calculator.operator = null;
        calculator.waitingForNewValue = true;
        removeActiveOperator();
        updateDisplay();
    }
}

/**
 * Remove active state from all operator buttons
 */
function removeActiveOperator() {
    const operatorButtons = document.querySelectorAll('.btn.operator');
    operatorButtons.forEach(btn => btn.classList.remove('active'));
}

/**
 * Handle button clicks
 */
function handleButtonClick(event) {
    const button = event.currentTarget;
    
    // Number button
    if (button.hasAttribute('data-number')) {
        const number = button.getAttribute('data-number');
        inputNumber(number);
    }
    
    // Operator button
    else if (button.hasAttribute('data-operator')) {
        const operator = button.getAttribute('data-operator');
        inputOperator(operator);
    }
    
    // Equals button
    else if (button.hasAttribute('data-action') && 
             button.getAttribute('data-action') === 'equals') {
        performCalculation();
    }
    
    // Clear button
    else if (button.hasAttribute('data-action') && 
             button.getAttribute('data-action') === 'clear') {
        clearAll();
    }
    
    // Delete button
    else if (button.hasAttribute('data-action') && 
             button.getAttribute('data-action') === 'delete') {
        deleteLast();
    }
}

/**
 * Handle keyboard input
 */
function handleKeyboardInput(event) {
    const key = event.key;
    
    // Numbers and decimal point
    if (key >= '0' && key <= '9' || key === '.') {
        inputNumber(key);
    }
    
    // Operators
    else if (key === '+') {
        inputOperator('+');
    }
    else if (key === '-') {
        inputOperator('-');
    }
    else if (key === '*' || key === '×') {
        inputOperator('×');
    }
    else if (key === '/' || key === '÷') {
        event.preventDefault(); // Prevent browser search
        inputOperator('÷');
    }
    
    // Equals
    else if (key === '=' || key === 'Enter') {
        event.preventDefault();
        performCalculation();
    }
    
    // Clear
    else if (key === 'Escape' || key === 'c' || key === 'C') {
        clearAll();
    }
    
    // Delete/Backspace
    else if (key === 'Backspace' || key === 'Delete') {
        deleteLast();
    }
}

/**
 * Initialize the calculator
 */
function init() {
    // Add click event listeners to all buttons
    buttons.forEach(button => {
        button.addEventListener('click', handleButtonClick);
    });
    
    // Add keyboard event listener
    document.addEventListener('keydown', handleKeyboardInput);
    
    // Initial display update
    updateDisplay();
}

// Initialize calculator when DOM is loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
