document.addEventListener("DOMContentLoaded", () => {

    // --- Datos base ---
    const destinos = [
        { nombre: "Argentina", precio: 200 },
        { nombre: "Brasil", precio: 500 },
        { nombre: "México", precio: 700 },
        { nombre: "Europa", precio: 1000 }
    ];

    const alojamientos = [
        { tipo: "Hostel", extra: 50 },
        { tipo: "Hotel", extra: 100 },
        { tipo: "Departamento", extra: 200 }
    ];

    // --- Referencias DOM ---
    const destinoSelect = document.getElementById("destino");
    const alojamientoSelect = document.getElementById("alojamiento");
    const formSimulador = document.getElementById("formSimulador");
    const resultadoDiv = document.getElementById("resultado");
    const listaReservas = document.getElementById("listaReservas");

    // --- Cargar opciones en los select ---
    destinos.forEach(dest => {
        const option = document.createElement("option");
        option.value = dest.nombre;
        option.textContent = `${dest.nombre} - USD ${dest.precio}/día`;
        destinoSelect.appendChild(option);
    });

    alojamientos.forEach(aloj => {
        const option = document.createElement("option");
        option.value = aloj.tipo;
        option.textContent = `${aloj.tipo} (+USD ${aloj.extra})`;
        alojamientoSelect.appendChild(option);
    });

    // --- Recuperar reservas desde localStorage ---
    let reservas = JSON.parse(localStorage.getItem("reservas")) || [];
    mostrarReservas();

    // --- Evento principal del formulario ---
    formSimulador.addEventListener("submit", (e) => {
        e.preventDefault();

        const destinoElegido = destinos.find(d => d.nombre === destinoSelect.value);
        const alojamientoElegido = alojamientos.find(a => a.tipo === alojamientoSelect.value);
        const dias = parseInt(document.getElementById("dias").value);
        const personas = parseInt(document.getElementById("personas").value);

        if (isNaN(dias) || isNaN(personas) || dias <= 0 || personas <= 0) {
            resultadoDiv.innerHTML = `<p class="text-danger">Por favor, ingresá valores válidos.</p>`;
            return;
        }

        const total = (destinoElegido.precio + alojamientoElegido.extra) * dias * personas;

        // --- Mostrar resultado ---
        resultadoDiv.innerHTML = `
            <div class="alert alert-info">
                <h4>Resumen del viaje</h4>
                <p><strong>Destino:</strong> ${destinoElegido.nombre}</p>
                <p><strong>Alojamiento:</strong> ${alojamientoElegido.tipo}</p>
                <p><strong>Días:</strong> ${dias}</p>
                <p><strong>Personas:</strong> ${personas}</p>
                <h5>Total estimado: <strong>USD ${total}</strong></h5>
                <button id="confirmarReserva" class="btn btn-primary mt-3">Confirmar reserva</button>
            </div>
        `;

        // --- Confirmar reserva ---
        document.getElementById("confirmarReserva").addEventListener("click", () => {
            const nuevaReserva = {
                destino: destinoElegido.nombre,
                alojamiento: alojamientoElegido.tipo,
                dias,
                personas,
                total,
                fecha: new Date().toLocaleString()
            };

            reservas.push(nuevaReserva);
            localStorage.setItem("reservas", JSON.stringify(reservas));

            mostrarReservas();
            resultadoDiv.innerHTML = `<div class="alert alert-success">✅ ¡Reserva confirmada! Guardada con éxito.</div>`;
            formSimulador.reset();
        });
    });

    // --- Función para mostrar reservas guardadas ---
    function mostrarReservas() {
        listaReservas.innerHTML = "";

        if (reservas.length === 0) {
            listaReservas.innerHTML = `<li class="list-group-item text-center">No hay reservas guardadas.</li>`;
            return;
        }

        reservas.forEach((reserva, index) => {
            const li = document.createElement("li");
            li.className = "list-group-item d-flex justify-content-between align-items-center";
            li.innerHTML = `
                <span>
                    <strong>${reserva.destino}</strong> - ${reserva.alojamiento} 
                    (${reserva.dias} días, ${reserva.personas} personas)
                    <br><small>Total: USD ${reserva.total} | ${reserva.fecha}</small>
                </span>
                <button class="btn btn-danger btn-sm" data-index="${index}">Eliminar</button>
            `;
            listaReservas.appendChild(li);
        });

        // --- Eliminar reservas individuales ---
        document.querySelectorAll("#listaReservas button").forEach(btn => {
            btn.addEventListener("click", (e) => {
                const i = e.target.dataset.index;
                reservas.splice(i, 1);
                localStorage.setItem("reservas", JSON.stringify(reservas));
                mostrarReservas();
            });
        });
    }
});