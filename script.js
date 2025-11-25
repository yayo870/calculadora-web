// --- Control de Pestañas ---
function openTab(evt, tabName) {
    let i, tabcontent, tabbuttons;

    tabcontent = document.getElementsByClassName("tab-content");
    for (i = 0; i < tabcontent.length; i++) {
        tabcontent[i].style.display = "none";
        tabcontent[i].classList.remove('active');
    }

    tabbuttons = document.getElementsByClassName("tab-button");
    for (i = 0; i < tabbuttons.length; i++) {
        tabbuttons[i].classList.remove("active");
    }

    document.getElementById(tabName).style.display = "flex";
    document.getElementById(tabName).classList.add('active');
    evt.currentTarget.classList.add("active");

    // Reiniciar displays al cambiar de pestaña
    if (tabName === 'standard') {
        clearDisplay('standard');
    } else if (tabName === 'algebra') {
        clearDisplay('algebra');
    } else if (tabName === 'roman') {
        document.getElementById('arabicInput').value = '';
        document.getElementById('romanResult').innerHTML = '';
        document.getElementById('romanInput').value = '';
        document.getElementById('arabicResult').innerHTML = '';
    }
}

// Inicializar la primera pestaña al cargar
document.addEventListener("DOMContentLoaded", () => {
    document.querySelector(".tab-button").click();
});


// --- Lógica de la Calculadora Estándar y Álgebra ---
const calculatorStates = {
    standard: {
        display: document.getElementById('display-standard'),
        currentInput: '0',
        isCalculated: false,
    },
    algebra: {
        display: document.getElementById('display-algebra'),
        currentInput: '0',
        isCalculated: false,
    }
};

/**
 * Agrega el valor del botón a la pantalla de la calculadora activa.
 * @param {string} calcType - 'standard' o 'algebra'.
 * @param {string} value - El número o operador a agregar.
 */
function appendToDisplay(calcType, value) {
    const state = calculatorStates[calcType];

    // Manejo de la potencia para la calculadora de álgebra
    if (calcType === 'algebra' && value === '^') {
        value = '**'; // JavaScript usa ** para potencia
    }

    // Si acabamos de calcular y presionamos un número, reinicia la entrada
    if (state.isCalculated && !isNaN(parseFloat(value))) { // Usar parseFloat para manejar decimales
        state.currentInput = value;
        state.isCalculated = false;
    } 
    // Si acabamos de calcular y presionamos un operador, permite continuar
    else if (state.isCalculated && isNaN(parseFloat(value)) && value !== '.') { // Si es operador
        state.isCalculated = false;
        state.currentInput += value;
    }
    else {
        // Evita ceros iniciales
        if (state.currentInput === '0' && value !== '.' && isNaN(parseFloat(value))) {
             // Si currentInput es '0' y se intenta añadir un operador (no un punto), reemplazar el 0
            state.currentInput = value;
        } else if (state.currentInput === '0' && value !== '.') {
            state.currentInput = value;
        } else {
            state.currentInput += value;
        }
    }
    // Reemplaza * por × y ** por ^ para visualización
    state.display.innerHTML = state.currentInput.replace(/\*\*/g, '^').replace(/\*/g, '×'); 
}

/**
 * Borra la pantalla y reinicia el cálculo.
 * @param {string} calcType - 'standard' o 'algebra'.
 */
function clearDisplay(calcType) {
    const state = calculatorStates[calcType];
    state.currentInput = '0';
    state.isCalculated = false;
    state.display.innerHTML = state.currentInput;
}

/**
 * Cambia el signo del último número en la expresión. (Solo para la estándar)
 */
function changeSign(calcType) {
    if (calcType !== 'standard') return; // Solo funciona en la calculadora estándar

    const state = calculatorStates[calcType];
    const lastNumberMatch = state.currentInput.match(/(\d+\.?\d*)$/);

    if (lastNumberMatch) {
        const lastNumber = lastNumberMatch[0];
        const lastNumberIndex = state.currentInput.lastIndexOf(lastNumber);
        
        // Si el número es positivo, lo encierra en paréntesis con un menos
        if (!state.currentInput.substring(0, lastNumberIndex).endsWith('(-') && lastNumber !== '0') {
            const newNumber = `(-${lastNumber})`;
            state.currentInput = state.currentInput.substring(0, lastNumberIndex) + newNumber;
        } 
        // Si ya tiene un signo negativo envuelto, lo quita
        else if (state.currentInput.substring(lastNumberIndex - 2, lastNumberIndex) === '(-') {
             const startRemove = state.currentInput.lastIndexOf('(-', lastNumberIndex - 2);
             const endRemove = state.currentInput.indexOf(')', lastNumberIndex + lastNumber.length);
             
             if(startRemove !== -1 && endRemove !== -1) {
                 const before = state.currentInput.substring(0, startRemove);
                 const after = state.currentInput.substring(endRemove + 1);
                 state.currentInput = before + lastNumber + after;
             }
        }
    }
    state.display.innerHTML = state.currentInput.replace(/\*/g, '×');
}

/**
 * Calcula el porcentaje (divide el último número por 100). (Solo para la estándar)
 */
function calculatePercentage(calcType) {
    if (calcType !== 'standard') return; // Solo funciona en la calculadora estándar

    const state = calculatorStates[calcType];
    const lastNumberMatch = state.currentInput.match(/(\d+\.?\d*)$/);
    
    if (lastNumberMatch) {
        const lastNumber = parseFloat(lastNumberMatch[0]);
        const percentageValue = lastNumber / 100;
        
        const lastNumberIndex = state.currentInput.lastIndexOf(lastNumberMatch[0]);
        
        state.currentInput = state.currentInput.substring(0, lastNumberIndex) + percentageValue.toString();
    }
    state.display.innerHTML = state.currentInput.replace(/\*/g, '×');
}

/**
 * Evalúa la expresión actual y muestra el resultado.
 * @param {string} calcType - 'standard' o 'algebra'.
 */
function calculate(calcType) {
    const state = calculatorStates[calcType];
    try {
        let expression = state.currentInput;
        // Reemplazar ^ por ** para eval en expresiones de álgebra
        if (calcType === 'algebra') {
            expression = expression.replace(/\^/g, '**');
        }

        let result = eval(expression); 
        
        if (result.toString().includes('.')) {
            result = parseFloat(result.toFixed(10)); 
        }

        state.display.innerHTML = result;
        state.currentInput = result.toString();
        state.isCalculated = true; 
    } catch (error) {
        state.display.innerHTML = 'Error';
        state.currentInput = '0';
        state.isCalculated = true;
    }
}


// --- Lógica del Conversor de Números Romanos ---

const romanNumeralsMap = {
    M: 1000, CM: 900, D: 500, CD: 400, C: 100, XC: 90, L: 50, XL: 40, X: 10, IX: 9, V: 5, IV: 4, I: 1
};

const romanNumeralsArray = [
    { value: 1000, symbol: 'M' },
    { value: 900, symbol: 'CM' },
    { value: 500, symbol: 'D' },
    { value: 400, symbol: 'CD' },
    { value: 100, symbol: 'C' },
    { value: 90, symbol: 'XC' },
    { value: 50, symbol: 'L' },
    { value: 40, symbol: 'XL' },
    { value: 10, symbol: 'X' },
    { value: 9, symbol: 'IX' },
    { value: 5, symbol: 'V' },
    { value: 4, symbol: 'IV' },
    { value: 1, symbol: 'I' }
];

/**
 * Convierte un número arábigo a romano.
 */
function convertArabicToRoman() {
    const arabicInput = document.getElementById('arabicInput');
    const romanResult = document.getElementById('romanResult');
    let num = parseInt(arabicInput.value);

    if (isNaN(num) || num < 1 || num > 3999) {
        romanResult.innerHTML = 'Error: Introduce un número entre 1 y 3999.';
        return;
    }

    let roman = '';
    for (let i = 0; i < romanNumeralsArray.length; i++) {
        while (num >= romanNumeralsArray[i].value) {
            roman += romanNumeralsArray[i].symbol;
            num -= romanNumeralsArray[i].value;
        }
    }
    romanResult.innerHTML = roman;
}

/**
 * Convierte un número romano a arábigo.
 */
function convertRomanToArabic() {
    const romanInput = document.getElementById('romanInput');
    const arabicResult = document.getElementById('arabicResult');
    let roman = romanInput.value.toUpperCase(); // Convertir a mayúsculas
    let arabic = 0;
    let i = 0;

    // Validación básica de formato romano (solo letras permitidas)
    if (!/^[IVXLCDM]*$/.test(roman) && roman !== '') {
        arabicResult.innerHTML = 'Error: Formato romano inválido.';
        return;
    }
    if (roman === '') {
        arabicResult.innerHTML = '';
        return;
    }

    while (i < roman.length) {
        // Mirar si hay un par de símbolos (ej. IV, IX)
        const twoChar = roman.substring(i, i + 2);
        if (romanNumeralsMap[twoChar]) {
            arabic += romanNumeralsMap[twoChar];
            i += 2;
        } else {
            // Si no, tomar un solo símbolo
            const oneChar = roman.substring(i, i + 1);
            if (romanNumeralsMap[oneChar]) {
                arabic += romanNumeralsMap[oneChar];
                i += 1;
            } else {
                // Si el carácter no es un símbolo romano válido
                arabicResult.innerHTML = 'Error: Símbolo romano no reconocido.';
                return;
            }
        }
    }
    arabicResult.innerHTML = arabic;
}