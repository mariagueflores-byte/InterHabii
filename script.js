
// ======================================
// INTERHABI - INTERCAMBIO DE HABILIDADES
// ======================================

// GUARDAR Y RECUPERAR INFORMACIÓN

let usuarios = JSON.parse(localStorage.getItem("usuariosInterHabi")) || [];
let conexiones = JSON.parse(localStorage.getItem("conexionesInterHabi")) || [];
let usuarioActual = localStorage.getItem("usuarioActual") || "";

function guardarDatos() {
    localStorage.setItem("usuariosInterHabi", JSON.stringify(usuarios));
    localStorage.setItem("conexionesInterHabi", JSON.stringify(conexiones));
}

// NAVEGACIÓN ENTRE PANTALLAS

function mostrar(id) {
    if (["perfil", "buscar", "conexiones"].includes(id) && !usuarioActual) {
        alert("Primero inicia sesión.");
        id = "login";
    }

    document.querySelectorAll(".pantalla").forEach(p => {
        p.classList.remove("activa");
    });

    document.getElementById(id).classList.add("activa");

    if (id === "perfil") cargarPerfil();
    if (id === "buscar") buscarPersonas();
    if (id === "conexiones") mostrarConexiones();

    window.scrollTo(0, 0);
}

// FECHA DE NACIMIENTO

const dia = document.getElementById("dia");
const mes = document.getElementById("mes");
const anio = document.getElementById("anio");

for (let i = 1; i <= 31; i++) {
    dia.add(new Option(i, i));
}

const meses = [
    "Enero", "Febrero", "Marzo", "Abril",
    "Mayo", "Junio", "Julio", "Agosto",
    "Septiembre", "Octubre", "Noviembre", "Diciembre"
];

meses.forEach((nombre, i) => {
    mes.add(new Option(nombre, i + 1));
});

// AÑOS DESDE 2006 HASTA EL AÑO ACTUAL

const anioActual = new Date().getFullYear();

for (let i = anioActual; i >= 2006; i--) {
    anio.add(new Option(i, i));
}

// CALCULAR EDAD AUTOMÁTICAMENTE

function calcularEdad(d, m, a) {
    const hoy = new Date();

    let edad = hoy.getFullYear() - a;

    if (
        hoy.getMonth() + 1 < m ||
        (hoy.getMonth() + 1 === m && hoy.getDate() < d)
    ) {
        edad--;
    }

    return edad;
}

function fechaValida(d, m, a) {
    const fecha = new Date(a, m - 1, d);

    return (
        fecha.getFullYear() === a &&
        fecha.getMonth() === m - 1 &&
        fecha.getDate() === d &&
        a >= 2006 &&
        a <= anioActual
    );
}

function actualizarEdad() {
    const d = Number(dia.value);
    const m = Number(mes.value);
    const a = Number(anio.value);

    const texto = document.getElementById("edad");

    if (!d || !m || !a) {
        texto.textContent = "Edad: se calcula automáticamente";
        return;
    }

    if (!fechaValida(d, m, a)) {
        texto.textContent = "Selecciona una fecha válida.";
        return;
    }

    texto.textContent = "Edad: " + calcularEdad(d, m, a) + " años";
}

dia.addEventListener("change", actualizarEdad);
mes.addEventListener("change", actualizarEdad);
anio.addEventListener("change", actualizarEdad);

// REGISTRO DE USUARIOS

document.getElementById("formRegistro").addEventListener("submit", function(e) {
    e.preventDefault();

    const nombre = document.getElementById("nombre").value.trim();
    const d = Number(dia.value);
    const m = Number(mes.value);
    const a = Number(anio.value);
    const ciudad = document.getElementById("ciudad").value.trim();
    const pais = document.getElementById("pais").value.trim();
    const correo = document.getElementById("correo").value.trim().toLowerCase();
    const password = document.getElementById("password").value;
    const ensenar = document.getElementById("ensenar").value.trim();
    const aprender = document.getElementById("aprender").value.trim();

    if (!fechaValida(d, m, a)) {
        alert("Verifica tu fecha de nacimiento.");
        return;
    }

    if (usuarios.some(u => u.correo === correo)) {
        alert("Este correo ya está registrado.");
        return;
    }

    const nuevoUsuario = {
        nombre,
        dia: d,
        mes: m,
        anio: a,
        ciudad,
        pais,
        correo,
        password,
        ensenar,
        aprender
    };

    usuarios.push(nuevoUsuario);

    usuarioActual = correo;

    guardarDatos();

    localStorage.setItem("usuarioActual", usuarioActual);

    this.reset();

    document.getElementById("pais").value = "México";
    actualizarEdad();

    alert("¡Cuenta creada correctamente!");

    mostrar("perfil");
});

// INICIAR SESIÓN

document.getElementById("formLogin").addEventListener("submit", function(e) {
    e.preventDefault();

    const correo = document.getElementById("correoLogin").value.trim().toLowerCase();
    const password = document.getElementById("passwordLogin").value;

    const usuario = usuarios.find(u =>
        u.correo === correo && u.password === password
    );

    if (!usuario) {
        alert("Correo o contraseña incorrectos.");
        return;
    }

    usuarioActual = usuario.correo;

    localStorage.setItem("usuarioActual", usuarioActual);

    this.reset();

    alert("¡Bienvenido a InterHabi!");

    mostrar("perfil");
});

// CARGAR PERFIL

function cargarPerfil() {
    const usuario = usuarios.find(u => u.correo === usuarioActual);

    if (!usuario) {
        mostrar("login");
        return;
    }
    mostrarFotoPerfil(usuario);

    const edad = calcularEdad(
        usuario.dia,
        usuario.mes,
        usuario.anio
    );

    document.getElementById("nombrePerfil").textContent =
        usuario.nombre;

    document.getElementById("edadPerfil").textContent =
        "♟ " + edad + " años";

    document.getElementById("ubicacionPerfil").textContent =
        "📍 " + usuario.ciudad + ", " + usuario.pais;

    document.getElementById("habilidadEnsenar").textContent =
        usuario.ensenar;

    document.getElementById("habilidadAprender").textContent =
        usuario.aprender;
}
const foto = document.getElementById("fotoPerfil");

foto.src = usuario.foto || "";

foto.alt = usuario.foto
    ? "Foto de " + usuario.nombre
    : "Sin foto de perfil";

// EDITAR PERFIL

function editarPerfil() {
    const usuario = usuarios.find(u => u.correo === usuarioActual);

    if (!usuario) return;

    const nombre = prompt("Nombre completo:", usuario.nombre);
    if (nombre === null) return;

    const ciudad = prompt("Ciudad:", usuario.ciudad);
    if (ciudad === null) return;

    const ensenar = prompt("Habilidad que puedes enseñar:", usuario.ensenar);
    if (ensenar === null) return;

    const aprender = prompt("Habilidad que quieres aprender:", usuario.aprender);
    if (aprender === null) return;

    if (!nombre.trim() || !ciudad.trim() ||
        !ensenar.trim() || !aprender.trim()) {
        alert("Completa todos los campos.");
        return;
    }

    usuario.nombre = nombre.trim();
    usuario.ciudad = ciudad.trim();
    usuario.ensenar = ensenar.trim();
    usuario.aprender = aprender.trim();

    guardarDatos();
    cargarPerfil();

    alert("Perfil actualizado.");
}

// BUSCAR PERSONAS

function buscarPersonas() {
    const buscador = document.getElementById("buscador").value
        .toLowerCase().trim();

    const resultados = document.getElementById("resultados");

    resultados.innerHTML = "";

    const encontrados = usuarios.filter(u =>
        u.correo !== usuarioActual &&
        (
            u.nombre.toLowerCase().includes(buscador) ||
            u.ensenar.toLowerCase().includes(buscador) ||
            u.aprender.toLowerCase().includes(buscador) ||
            u.ciudad.toLowerCase().includes(buscador)
        )
    );

    if (encontrados.length === 0) {
        resultados.innerHTML = `
            <div class="sin-resultados">
                <h3>No se encontraron personas</h3>
                <p>Intenta buscar otra habilidad.</p>
            </div>
        `;
        return;
    }

    encontrados.forEach(usuario => {
        const conectado = conexiones.includes(usuario.correo);

        const tarjeta = document.createElement("div");
        tarjeta.className = "persona";

        const nombre = document.createElement("h3");
        nombre.textContent = "👤 " + usuario.nombre;

        const ubicacion = document.createElement("p");
        ubicacion.textContent =
            "📍 " + usuario.ciudad + ", " + usuario.pais;

        const ensena = document.createElement("p");
        ensena.textContent = "Enseña: " + usuario.ensenar;

        const aprende = document.createElement("p");
        aprende.textContent = "Quiere aprender: " + usuario.aprender;

        const boton = document.createElement("button");
        boton.className = conectado ? "azul" : "verde";
        boton.textContent = conectado ? "Conectado" : "Conectar";
        boton.disabled = conectado;

        boton.addEventListener("click", () => {
            conectar(usuario.correo);
        });

        tarjeta.append(
            nombre,
            ubicacion,
            ensena,
            aprende,
            boton
        );

        resultados.appendChild(tarjeta);
    });
}

// CREAR CONEXIÓN

function conectar(correo) {
    if (!conexiones.includes(correo)) {
        conexiones.push(correo);

        guardarDatos();

        alert("¡Conexión agregada correctamente!");

        buscarPersonas();
    }
}

// MOSTRAR CONEXIONES

function mostrarConexiones() {
    const lista = document.getElementById("listaConexiones");

    lista.innerHTML = "";

    const misConexiones = usuarios.filter(u =>
        conexiones.includes(u.correo)
    );

    if (misConexiones.length === 0) {
        lista.innerHTML = `
            <div class="sin-resultados">
                <h3>Aún no tienes conexiones.</h3>
                <p>Busca personas para comenzar a intercambiar habilidades.</p>
            </div>
        `;
        return;
    }

    misConexiones.forEach(usuario => {
        const tarjeta = document.createElement("div");
        tarjeta.className = "persona";

        const titulo = document.createElement("h3");
        titulo.textContent = "👤 " + usuario.nombre;

        const habilidad = document.createElement("p");
        habilidad.textContent = "Enseña: " + usuario.ensenar;

        const boton = document.createElement("button");
        boton.className = "rojo";
        boton.textContent = "Eliminar conexión";

        boton.addEventListener("click", () => {
            conexiones = conexiones.filter(
                correo => correo !== usuario.correo
            );

            guardarDatos();
            mostrarConexiones();

            alert("Conexión eliminada.");
        });

        tarjeta.append(titulo, habilidad, boton);

        lista.appendChild(tarjeta);
    });
}

// CERRAR SESIÓN

function cerrarSesion() {
    usuarioActual = "";

    localStorage.removeItem("usuarioActual");

    alert("Sesión cerrada correctamente.");

    mostrar("inicio");
}

// INICIAR APLICACIÓN

mostrar("inicio");
// =================================
// SUBIR Y GUARDAR FOTO DE PERFIL
// =================================

const subirFoto = document.getElementById("subirFoto");

subirFoto.addEventListener("change", function(e) {

    const archivo = e.target.files[0];

    if (!archivo) return;

    if (!archivo.type.startsWith("image/")) {
        alert("Selecciona una imagen válida.");
        return;
    }

    if (archivo.size > 2 * 1024 * 1024) {
        alert("La imagen debe pesar menos de 2 MB.");
        subirFoto.value = "";
        return;
    }

    const lector = new FileReader();

    lector.onload = function() {

        const usuario = usuarios.find(
            u => u.correo === usuarioActual
        );

        if (!usuario) return;

        usuario.foto = lector.result;

        guardarDatos();

        cargarPerfil();

        alert("¡Foto de perfil actualizada!");
    };

    lector.readAsDataURL(archivo);
});

// ===================================
// AVATAR PREDETERMINADO Y FOTO PERSONAL
// ===================================

// MOSTRAR AVATAR O FOTOGRAFÍA

function mostrarFotoPerfil(usuario) {

    const avatar = document.getElementById("avatarVisual");

    if (usuario.foto) {

        avatar.textContent = "";
        avatar.style.backgroundImage =
            `url("${usuario.foto}")`;

    } else {

        avatar.style.backgroundImage = "none";
        avatar.textContent = "👤";

    }
}

// SUBIR FOTOGRAFÍA

document.getElementById("subirFoto").addEventListener(
    "change",
    function(event) {

        const archivo = event.target.files[0];

        if (!archivo) return;

        if (!archivo.type.startsWith("image/")) {
            alert("Selecciona una fotografía válida.");
            return;
        }

        if (archivo.size > 1024 * 1024) {
            alert("La fotografía debe pesar menos de 1 MB.");
            this.value = "";
            return;
        }

        const lector = new FileReader();

        lector.onload = function() {

            const usuario = usuarios.find(
                u => u.correo === usuarioActual
            );

            if (!usuario) return;

            usuario.foto = lector.result;

            guardarDatos();

            mostrarFotoPerfil(usuario);

            alert("¡Tu fotografía se actualizó correctamente!");

        };

        lector.readAsDataURL(archivo);

    }
);
