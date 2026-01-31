document.addEventListener("DOMContentLoaded", () => {

  /* ======================
     ALERTAS BOOTSTRAP
  ====================== */
  function mostrarAlerta(mensaje, tipo) {
    $("#alerta").html(`
      <div class="alert alert-${tipo} alert-dismissible fade show" role="alert">
        ${mensaje}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
      </div>
    `);
  }

  /* ======================
     LOGIN (jQuery)
  ====================== */
  if ($("#loginForm").length) {
    $("#loginForm").submit(function (e) {
      e.preventDefault();

      const email = $("#email").val();
      const password = $("#password").val();

      if (email === "" || password === "") {
        mostrarAlerta("Completa todos los campos", "danger");
        return;
      }

      mostrarAlerta("Inicio de sesión exitoso", "success");

      setTimeout(() => {
        window.location.href = "menu.html";
      }, 1200);
    });
  }

  /* ======================
     SALDO
  ====================== */
  let saldo = parseFloat(localStorage.getItem("saldo")) || 10000;
  localStorage.setItem("saldo", saldo);

  const saldoSpan = document.getElementById("saldo");
  if (saldoSpan) {
    saldoSpan.textContent = saldo;
  }

  /* ======================
     MOVIMIENTOS
  ====================== */
  let transactions = JSON.parse(localStorage.getItem("transactions")) || [];

  const dateNow = () => new Date().toLocaleString();

  /* ======================
     DEPÓSITO
  ====================== */
  const depositForm = document.getElementById("depositForm");
  if (depositForm) {
    depositForm.addEventListener("submit", e => {
      e.preventDefault();

      const amount = +document.getElementById("depositAmount").value;

      saldo += amount;
      transactions.unshift({
        type: "Ingreso",
        amount,
        date: dateNow()
      });

      localStorage.setItem("saldo", saldo);
      localStorage.setItem("transactions", JSON.stringify(transactions));

      window.location.href = "menu.html";
    });
  }

    /* ======================
     DEPÓSITO (jQuery)
  ====================== */
  if ($("#depositForm").length) {

    // Mostrar saldo actual
    const saldoActual = parseFloat(localStorage.getItem("saldo")) || 0;
    $("#saldoActual").text(saldoActual);

    $("#depositForm").submit(function (e) {
      e.preventDefault();

      const monto = Number($("#depositAmount").val());
      let saldo = parseFloat(localStorage.getItem("saldo")) || 0;
      let transactions = JSON.parse(localStorage.getItem("transactions")) || [];

      if (monto <= 0) {
        $("#alert-container").html(`
          <div class="alert alert-danger">Ingresa un monto válido</div>
        `);
        return;
      }

      saldo += monto;

      transactions.unshift({
        type: "Ingreso",
        amount: monto,
        date: new Date().toLocaleString()
      });

      localStorage.setItem("saldo", saldo);
      localStorage.setItem("transactions", JSON.stringify(transactions));

      // Alerta Bootstrap éxito
      $("#alert-container").html(`
        <div class="alert alert-success">
          Depósito realizado con éxito
        </div>
      `);

      // Leyenda monto depositado
      $("#leyendaDeposito").html(`
        Has depositado <strong>$${monto}</strong>
      `);

      // Redirección con retraso
      setTimeout(() => {
        window.location.href = "menu.html";
      }, 2000);
    });
  }


  /* ======================
     CONTACTOS
  ====================== */
  let contactos = JSON.parse(localStorage.getItem("contactos")) || [];
  const contactSelect = document.getElementById("contactSelect");

  function cargarContactos() {
    if (!contactSelect) return;

    contactSelect.innerHTML = "<option value=''>Seleccionar contacto</option>";

    contactos.forEach(c => {
      const option = document.createElement("option");
      option.value = c.nombre;
      option.textContent = c.nombre;
      contactSelect.appendChild(option);
    });
  }

  cargarContactos();

  /* ======================
     MODAL CONTACTO
  ====================== */
  const modal = document.getElementById("modalContacto");
  const btnAgregarContacto = document.getElementById("btnAgregarContacto");
  const btnCerrarModal = document.getElementById("cerrarModal");
  const btnGuardarContacto = document.getElementById("guardarContacto");

  if (btnAgregarContacto) {
    btnAgregarContacto.addEventListener("click", () => {
      modal.style.display = "block";
    });
  }

  if (btnCerrarModal) {
    btnCerrarModal.addEventListener("click", () => {
      modal.style.display = "none";
    });
  }

  if (btnGuardarContacto) {
    btnGuardarContacto.addEventListener("click", () => {
      const nombre = document.getElementById("nombre").value;
      const cbu = document.getElementById("cbu").value;
      const alias = document.getElementById("alias").value;
      const banco = document.getElementById("banco").value;

      if (!nombre || !cbu || !alias || !banco) {
        alert("Completa todos los campos");
        return;
      }

      contactos.push({ nombre, cbu, alias, banco });
      localStorage.setItem("contactos", JSON.stringify(contactos));

      cargarContactos();
      modal.style.display = "none";
      alert("Contacto agregado correctamente");
    });
  }

  /* ======================
     ENVÍO DE DINERO
  ====================== */
  const sendForm = document.getElementById("sendForm");
  if (sendForm) {
    sendForm.addEventListener("submit", e => {
      e.preventDefault();

      const amount = +document.getElementById("sendAmount").value;
      const contacto = contactSelect ? contactSelect.value : "";

      if (!contacto) {
        alert("Selecciona un contacto");
        return;
      }

      if (amount <= 0) {
        alert("Ingresa un monto válido");
        return;
      }

      if (amount > saldo) {
        alert("Saldo insuficiente");
        return;
      }

      saldo -= amount;
      transactions.unshift({
        type: "Egreso",
        amount,
        contacto,
        date: dateNow()
      });

      localStorage.setItem("saldo", saldo);
      localStorage.setItem("transactions", JSON.stringify(transactions));

      alert(`Transferencia realizada a ${contacto}`);
      window.location.href = "menu.html";
    });
  }

    /* ======================
     MOSTRAR / OCULTAR MODAL CONTACTO
  ====================== */
  $("#btnAgregarContacto").click(() => {
    $("#modalContacto").fadeIn();
  });

  $("#cerrarModal").click(() => {
    $("#modalContacto").fadeOut();
  });

  /* ======================
     VALIDAR NUEVO CONTACTO
  ====================== */
  $("#guardarContacto").click(() => {
    const nombre = $("#nombre").val().trim();
    const cbu = $("#cbu").val().trim();
    const alias = $("#alias").val().trim();
    const banco = $("#banco").val().trim();

    if (!nombre || !cbu || !alias || !banco) {
      alert("Todos los campos son obligatorios");
      return;
    }

    if (!/^\d{22}$/.test(cbu)) {
      alert("El CBU debe tener 22 dígitos numéricos");
      return;
    }
  });

  /* ======================
     BUSCAR CONTACTOS
  ====================== */
  $("#busquedaContacto").on("input", function () {
    const termino = $(this).val().toLowerCase();
    const contactos = JSON.parse(localStorage.getItem("contactos")) || [];

    $("#contactSelect").empty().append("<option value=''>Seleccionar contacto</option>");

    contactos
      .filter(c =>
        c.nombre.toLowerCase().includes(termino) ||
        c.alias.toLowerCase().includes(termino)
      )
      .forEach(c => {
        $("#contactSelect").append(
          `<option value="${c.nombre}">${c.nombre}</option>`
        );
      });
  });

  /* ======================
     MOSTRAR BOTÓN ENVIAR
  ====================== */
  $("#contactSelect").change(function () {
    if ($(this).val()) {
      $(this).addClass("border-success");
      $("#btnEnviarDinero").fadeIn();
    } else {
      $(this).removeClass("border-success");
      $("#btnEnviarDinero").fadeOut();
    }
  });

  /* ======================
     CONFIRMACIÓN ENVÍO
  ====================== */
  if ($("#sendForm").length) {
    $("#sendForm").submit(function () {
      $("#confirmacionEnvio").html(`
        <div class="alert alert-success">
          Envío de dinero realizado con éxito
        </div>
      `);
    });
  }


  /* ======================
     ÚLTIMOS MOVIMIENTOS
  ====================== */
  const lastList = document.getElementById("lastTransactions");
  if (lastList) {
    lastList.innerHTML = "";

    if (transactions.length === 0) {
      lastList.innerHTML = "<li class='list-group-item'>No hay movimientos</li>";
    } else {
      transactions.slice(0, 3).forEach(t => {
        const li = document.createElement("li");
        li.className = `list-group-item ${t.type === "Ingreso" ? "ingreso" : "egreso"}`;

        li.innerHTML = `
          ${t.type}${t.contacto ? " a " + t.contacto : ""} - $${t.amount}
          <br><small>${t.date}</small>
        `;

        lastList.appendChild(li);
      });
    }
  }

  /* ======================
     LIMPIAR MOVIMIENTOS
  ====================== */
  const clearBtn = document.getElementById("clearTransactions");
  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      localStorage.removeItem("transactions");
      transactions = [];

      if (lastList) {
        lastList.innerHTML = "<li class='list-group-item'>No hay movimientos</li>";
      }
    });
  }

});

  /* ======================
     BOTONES MENÚ PRINCIPAL
  ====================== */
  const mensajeMenu = document.getElementById("mensajeMenu");

  function redirigir(mensaje, destino) {
    if (mensajeMenu) {
      mensajeMenu.innerHTML = `
        <div class="alert alert-info mt-2">
          Redirigiendo a ${mensaje}...
        </div>
      `;
    }

    setTimeout(() => {
      window.location.href = destino;
    }, 1200);
  }

  const btnDepositar = document.getElementById("btnDepositar");
  if (btnDepositar) {
    btnDepositar.addEventListener("click", () => {
      redirigir("depositar", "deposit.html");
    });
  }

  const btnEnviar = document.getElementById("btnEnviar");
  if (btnEnviar) {
    btnEnviar.addEventListener("click", () => {
      redirigir("enviar dinero", "sendmoney.html");
    });
  }

  const btnMovimientos = document.getElementById("btnMovimientos");
  if (btnMovimientos) {
    btnMovimientos.addEventListener("click", () => {
      redirigir("últimos movimientos", "transactions.html");
    });
  }

  /* ======================
   LISTA DE TRANSACCIONES (FICTICIA)
====================== */
const listaTransacciones = [
  { tipo: "deposito", monto: 20000, fecha: "2024-11-10" },
  { tipo: "compra", monto: 8500, fecha: "2024-11-12" },
  { tipo: "transferencia", monto: 15000, fecha: "2024-11-14" },
  { tipo: "compra", monto: 4200, fecha: "2024-11-16" }
];

/* ======================
   OBTENER NOMBRE LEGIBLE
====================== */
function getTipoTransaccion(tipo) {
  switch (tipo) {
    case "deposito":
      return "Depósito";
    case "compra":
      return "Compra";
    case "transferencia":
      return "Transferencia recibida";
    default:
      return "Movimiento";
  }
}

/* ======================
   MOSTRAR MOVIMIENTOS
====================== */
function mostrarUltimosMovimientos(filtro = "todos") {
  $("#listaMovimientos").empty();

  const movimientosFiltrados = filtro === "todos"
    ? listaTransacciones
    : listaTransacciones.filter(t => t.tipo === filtro);

  if (movimientosFiltrados.length === 0) {
    $("#listaMovimientos").append(`
      <li class="list-group-item text-center">
        No hay movimientos para mostrar
      </li>
    `);
    return;
  }

  movimientosFiltrados.forEach(t => {
    $("#listaMovimientos").append(`
      <li class="list-group-item d-flex justify-content-between">
        <span>${getTipoTransaccion(t.tipo)}</span>
        <span>$${t.monto}</span>
      </li>
    `);
  });
}

/* ======================
   EVENTO FILTRO
====================== */
if ($("#filtroMovimientos").length) {
  mostrarUltimosMovimientos();

  $("#filtroMovimientos").change(function () {
    mostrarUltimosMovimientos($(this).val());
  });
}
$(document).ready(function(){
  $("#saldo").fadeIn();
});

