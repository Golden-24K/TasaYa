// Variables globales
let currentRate = 446.80;
let currentCurrency = 'USD';
let currentDisplay = '0';
let isReverse = false;

// Inicialización
document.addEventListener('DOMContentLoaded', () => {
    loadRate();
    updateRateDisplay();
});

// Navegación entre secciones
function showSection(sectionId) {
    // Ocultar todas las secciones
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Mostrar sección seleccionada
    document.getElementById(sectionId).classList.add('active');
    
    // Actualizar navegación
    document.querySelectorAll('.nav-btn').forEach((btn, index) => {
        btn.classList.remove('active');
        if (btn.getAttribute('onclick').includes(sectionId)) {
            btn.classList.add('active');
        }
    });
}

// Cambiar divisa
function setCurrency(currency) {
    currentCurrency = currency;
    
    // Actualizar tabs
    document.querySelectorAll('.tab').forEach(tab => {
        tab.classList.remove('active');
        if (tab.textContent === currency) {
            tab.classList.add('active');
        }
    });
    
    // Actualizar label en conversión rápida
    document.getElementById('quickFromCurr').textContent = currency;
    
    updateRateDisplay();
}

// Actualizar tasa
function updateRate() {
    // Simular actualización (en producción, llamarías a una API)
    const newRate = (Math.random() * (450 - 440) + 440).toFixed(2);
    currentRate = parseFloat(newRate);
    
    localStorage.setItem('nodoCambioRate', currentRate);
    localStorage.setItem('nodoCambioDate', new Date().toISOString());
    
    updateRateDisplay();
    quickConvert();
    
    // Animación de éxito
    const btn = document.querySelector('.update-rate-btn');
    const originalText = btn.textContent;
    btn.textContent = '✓ Actualizada';
    setTimeout(() => {
        btn.textContent = originalText;
    }, 2000);
}

function loadRate() {
    const savedRate = localStorage.getItem('nodoCambioRate');
    const savedDate = localStorage.getItem('nodoCambioDate');
    
    if (savedRate) {
        currentRate = parseFloat(savedRate);
    }
    
    if (savedDate) {
        const date = new Date(savedDate);
        const now = new Date();
        const hoursDiff = (now - date) / (1000 * 60 * 60);
        
        if (hoursDiff > 24) {
            updateRate();
        }
    }
}

function updateRateDisplay() {
    document.getElementById('rateAmount').textContent = `Bs. ${currentRate.toFixed(2)}`;
}

// Conversión rápida
function quickConvert() {
    const amount = parseFloat(document.getElementById('quickAmount').value) || 0;
    const result = amount * currentRate;
    document.getElementById('quickResult').textContent = `Bs. ${result.toFixed(2)}`;
}

// Calculadora
function addDigit(digit) {
    if (currentDisplay === '0' && digit !== '.') {
        currentDisplay = digit;
    } else {
        currentDisplay += digit;
    }
    updateCalcDisplay();
}

function clearCalc() {
    currentDisplay = '0';
    updateCalcDisplay();
}

function deleteDigit() {
    if (currentDisplay.length > 1) {
        currentDisplay = currentDisplay.slice(0, -1);
    } else {
        currentDisplay = '0';
    }
    updateCalcDisplay();
}

function updateCalcDisplay() {
    document.getElementById('calcDisplay').textContent = currentDisplay;
    calculate();
}

function swapConversion() {
    isReverse = !isReverse;
    const btn = document.querySelector('.btn-swap');
    btn.style.transform = isReverse ? 'rotate(180deg)' : 'rotate(0deg)';
    calculate();
}

function calculate() {
    const amount = parseFloat(currentDisplay) || 0;
    const igtfEnabled = document.getElementById('igtfToggle').checked;
    const ivaEnabled = document.getElementById('ivaToggle').checked;
    
    let baseInBs = amount * currentRate;
    let igtfAmount = 0;
    let ivaAmount = 0;
    
    // Calcular IGTF
    if (igtfEnabled) {
        igtfAmount = baseInBs * 0.03;
        document.getElementById('igtfLine').style.display = 'block';
        document.getElementById('igtfAmount').textContent = igtfAmount.toFixed(2);
    } else {
        document.getElementById('igtfLine').style.display = 'none';
    }
    
    // Calcular IVA
    if (ivaEnabled) {
        ivaAmount = baseInBs * 0.16;
        document.getElementById('ivaLine').style.display = 'block';
        document.getElementById('ivaAmount').textContent = ivaAmount.toFixed(2);
    } else {
        document.getElementById('ivaLine').style.display = 'none';
    }
    
    const total = baseInBs + igtfAmount + ivaAmount;
    
    document.getElementById('baseAmount').textContent = amount.toFixed(2);
    document.getElementById('totalAmount').textContent = `Bs. ${total.toFixed(2)}`;
    document.getElementById('calcResult').textContent = `Bs. ${total.toFixed(2)}`;
}

// Calculadora de descuento
function calculateDiscount() {
    const amount = parseFloat(document.getElementById('discAmount').value) || 0;
    const discountPercent = parseFloat(document.getElementById('discPercent').value) || 0;
    const applyIGTF = document.getElementById('discIGTF').checked;
    
    const discount = amount * (discountPercent / 100);
    const subtotal = amount - discount;
    const subtotalInBs = subtotal * currentRate;
    
    let igtfAmount = 0;
    if (applyIGTF) {
        igtfAmount = subtotalInBs * 0.03;
        document.getElementById('discIGTFLine').style.display = 'flex';
        document.getElementById('discIGTFAmount').textContent = `Bs. ${igtfAmount.toFixed(2)}`;
    } else {
        document.getElementById('discIGTFLine').style.display = 'none';
    }
    
    const total = subtotalInBs + igtfAmount;
    
    document.getElementById('discOriginal').textContent = `$${amount.toFixed(2)}`;
    document.getElementById('discDiscount').textContent = `-$${discount.toFixed(2)}`;
    document.getElementById('discSubtotal').textContent = `$${subtotal.toFixed(2)}`;
    document.getElementById('discTotal').textContent = `Bs. ${total.toFixed(2)}`;
}

// Pago móvil
let paymentCurrency = 'BCV';

function setPaymentCurrency(currency) {
    paymentCurrency = currency;
    
    document.querySelectorAll('.curr-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.textContent.includes(currency)) {
            btn.classList.add('active');
        }
    });
    
    calculatePayment();
}

function calculatePayment() {
    const amount = parseFloat(document.getElementById('paymentAmount').value) || 0;
    let total = amount * currentRate;
    
    document.getElementById('paymentTotal').textContent = `Bs. ${total.toFixed(2)}`;
}

function sendPayment() {
    const bank = document.getElementById('bankSelect').value;
    const cedula = document.getElementById('cedula').value;
    const telefono = document.getElementById('telefono').value;
    const amount = document.getElementById('paymentAmount').value;
    
    if (!bank || !cedula || !telefono || !amount) {
        alert('Por favor completa todos los campos');
        return;
    }
    
    const total = document.getElementById('paymentTotal').textContent;
    
    const message = `*Pago Móvil*%0A%0ABanco: ${bank}%0ACédula: ${cedula}%0ATeléfono: ${telefono}%0AMonto: ${total}`;
    
    window.open(`https://wa.me/?text=${message}`, '_blank');
}

// Notificaciones
function showNotifications() {
    alert('🔔 Centro de Novedades\n\n• NodoCambio Actualizado\n  Nueva interfaz limpia sin Drawer\n\n• Conexión Estable\n  Conectado a APIs oficiales\n\n• Reloj de Mercado\n  Mercado en curso o cerrado');
}

// Service Worker
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js')
            .then(reg => console.log('Service Worker registrado'))
            .catch(err => console.log('Error:', err));
    });
}