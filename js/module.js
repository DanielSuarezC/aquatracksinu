// ================= VARIABLES =================
let chart; // gráfica única

// ================= GUARDAR SIEMBRA =================
function guardarSiembra() {
    const siembra = {
        especie: document.getElementById("especie").value,
        peces: Number(document.getElementById("peces").value),
        fecha: document.getElementById("fecha").value,
        estanque: document.getElementById("estanque").value
    };

    localStorage.setItem("siembra", JSON.stringify(siembra));

    // Reiniciar eventos anteriores
    localStorage.setItem("eventos", JSON.stringify([]));

    alert("Siembra registrada con éxito");
    mostrarResultados();
    actualizarGrafica();
}

// ================= GUARDAR EVENTO DIARIO =================
function guardarEvento() {
    const evento = {
        mortalidad: Number(document.getElementById("mortalidad").value),
        alimento: Number(document.getElementById("alimento").value),
        obs: document.getElementById("obs").value,
        fecha: new Date().toLocaleDateString()
    };

    // Guardar múltiples eventos
    let eventos = JSON.parse(localStorage.getItem("eventos")) || [];
    eventos.push(evento);
    localStorage.setItem("eventos", JSON.stringify(eventos));

    // Actualizar pantallas
    mostrarResultados();
    mostrarHistorial();
    actualizarGrafica();

    alert("Evento guardado");
}


// ================= MOSTRAR RESULTADOS =================
function mostrarResultados() {
    const siembra = JSON.parse(localStorage.getItem("siembra"));
    const eventos = JSON.parse(localStorage.getItem("eventos")) || [];
    const resultadoTexto = document.getElementById("resultadoTexto");

    if (!siembra) {
        resultadoTexto.textContent = "Primero registra una siembra.";
        return;
    }

    const totalMuertes = eventos.reduce((t, e) => t + (e.mortalidad || 0), 0);
    const pecesVivos = siembra.peces - totalMuertes;
    const biomasa = pecesVivos * 0.5;
    const racion = biomasa * 0.03;
    const ultimo = eventos[eventos.length - 1] || {};

    resultadoTexto.innerHTML = `
        <strong>Especie:</strong> ${siembra.especie}<br>
        <strong>Peces vivos:</strong> ${pecesVivos}<br>
        <strong>Biomasa:</strong> ${biomasa.toFixed(2)} g<br>
        <strong>Ración diaria:</strong> ${racion.toFixed(2)} g<br>
        <strong>Última observación:</strong> ${ultimo.obs || "Ninguna"}
    `;
}

// ================= MOSTRAR HISTORIAL =================
function mostrarHistorial() {
    const eventos = JSON.parse(localStorage.getItem("eventos")) || [];
    const lista = document.getElementById("listaHistorial");

    if (eventos.length === 0) {
        lista.textContent = "No hay eventos registrados todavía.";
        return;
    }

    lista.innerHTML = ""; // limpiar

    eventos.forEach((e, i) => {
        const item = document.createElement("div");
        item.classList.add("evento-item");

        item.innerHTML = `
            <strong>Día ${i + 1} (${e.fecha})</strong><br>
            Mortalidad: ${e.mortalidad}<br>
            Alimento: ${e.alimento} g<br>
            Obs: ${e.obs || "Ninguna"}
            <hr>
        `;

        lista.appendChild(item);
    });
}


// ================= GRAFICAR =================
function actualizarGrafica() {
    const eventos = JSON.parse(localStorage.getItem("eventos")) || [];
    const siembra = JSON.parse(localStorage.getItem("siembra"));
    if (!siembra) return;

    let fechas = [];
    let biomasaData = [];
    let racionData = [];

    let muertesAcumuladas = 0;
    let pecesIniciales = siembra.peces;

    eventos.forEach(ev => {
        muertesAcumuladas += ev.mortalidad;
        const pecesVivos = pecesIniciales - muertesAcumuladas;

        const biomasa = pecesVivos * 0.5;
        const racion = biomasa * 0.03;

        fechas.push(ev.fecha);
        biomasaData.push(biomasa);
        racionData.push(racion);
    });

    const ctx = document.getElementById("grafica").getContext("2d");

    // Si la gráfica no existe, crearla
    if (!chart) {
        chart = new Chart(ctx, {
            type: "line",
            data: {
                labels: fechas,
                datasets: [
                    {
                        label: "Biomasa (g)",
                        data: biomasaData,
                        borderColor: "#0077b6",
                        borderWidth: 2
                    },
                    {
                        label: "Ración (g)",
                        data: racionData,
                        borderColor: "#00a884",
                        borderWidth: 2
                    }
                ]
            }
        });
    } else {
        // Actualizar datos si ya existe
        chart.data.labels = fechas;
        chart.data.datasets[0].data = biomasaData;
        chart.data.datasets[1].data = racionData;
        chart.update();
    }
}

// ================= INICIO =================
document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("btnSiembra").addEventListener("click", guardarSiembra);
    document.getElementById("btnEvento").addEventListener("click", guardarEvento);

    mostrarResultados();
    actualizarGrafica();
});
