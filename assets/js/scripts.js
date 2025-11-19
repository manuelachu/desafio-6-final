const clpMontoInput = document.getElementById('clp-monto');
const monedaDestinoSelect = document.getElementById('moneda-destino');
const btnBuscar = document.getElementById('btn-buscar');
const resultadoDiv = document.getElementById('resultado');
const errorMessageDiv = document.getElementById('error-message');
const chartCanvas = document.getElementById('historial-chart');

let historialChart = null;

const API_URL = 'https://mindicador.cl/api/';

function displayError(message) {
    errorMessageDiv.textContent = `❌ Error: ${message}`;
    console.error(message);
    resultadoDiv.textContent = "Error en la operación.";
}

async function getIndicadorData(moneda) {
    errorMessageDiv.textContent = '';
    
    try {
        const fullUrl = `${API_URL}${moneda}`;
        const response = await fetch(fullUrl);

        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status} - No se pudo acceder a los datos de la moneda.`);
        }

        const data = await response.json();
        return data;

    } catch (error) {
        displayError(error.message);
        return null;
    }
}

function renderChart(data, monedaNombre) {
    const ultimosDias = data.serie.slice(0, 10).reverse(); 
    
    const fechas = ultimosDias.map(item => {
        return item.fecha.substring(0, 10); 
    });
    
    const valores = ultimosDias.map(item => item.valor);

    if (historialChart) {
        historialChart.destroy();
    }
    
    const chartConfig = {
        type: 'line',
        data: {
            labels: fechas,
            datasets: [{
                label: `Valor del ${monedaNombre} (CLP)`,
                data: valores,
                borderColor: 'rgb(0, 188, 212)',
                backgroundColor: 'rgba(0, 188, 212, 0.2)',
                tension: 0.3,
                fill: true,
                pointRadius: 5,
                pointBackgroundColor: 'white'
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: false,
                    title: {
                        display: true,
                        text: 'Valor en CLP',
                        color: 'white'
                    },
                    grid: { color: 'rgba(255, 255, 255, 0.1)' },
                    ticks: { color: 'white' }
                },
                x: {
                    title: {
                        display: true,
                        text: 'Fecha',
                        color: 'white'
                    },
                    grid: { color: 'rgba(255, 255, 255, 0.1)' },
                    ticks: { color: 'white' }
                }
            },
            plugins: {
                legend: {
                    labels: { color: 'white' }
                },
                title: {
                    display: true,
                    text: `Historial de ${monedaNombre} (Últimos 10 días)`,
                    color: 'white'
                }
            }
        }
    };

    historialChart = new Chart(chartCanvas, chartConfig);
}

async function convertirMoneda() {
    const montoCLP = parseFloat(clpMontoInput.value);
    const monedaSeleccionada = monedaDestinoSelect.value;
    
    if (isNaN(montoCLP) || montoCLP <= 0) {
        displayError("Por favor, ingresa un monto válido en CLP.");
        return;
    }
    
    if (!monedaSeleccionada) {
        displayError("Por favor, selecciona una moneda de destino.");
        return;
    }

    resultadoDiv.textContent = "Cargando datos...";

    const data = await getIndicadorData(monedaSeleccionada);
    
    if (data) {
        const valorActual = data.serie[0].valor;
        const nombreMoneda = data.nombre;
        const unidadMedida = data.unidad_medida;
        
        const resultadoConversion = montoCLP / valorActual;
        
        const resultadoTexto = `${resultadoConversion.toFixed(2).toLocaleString('es-CL')} ${unidadMedida}`;
        
        resultadoDiv.innerHTML = `
            Resultado: <strong>${resultadoTexto}</strong>
        `;

        renderChart(data, nombreMoneda);

    } else {
        resultadoDiv.textContent = "Conversión fallida.";
    }
}

btnBuscar.addEventListener('click', convertirMoneda);