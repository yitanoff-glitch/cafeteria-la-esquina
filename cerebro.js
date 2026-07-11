/* ==========================================================================
   CONFIGURACIÓN GENERAL Y VARIABLES DE ESTADO
   ========================================================================== */
// URL de la API de prueba (reemplazable por tu propio endpoint o por 'productos.json' local)
const API_URL = 'https://api.jsonbin.io/v3/b/665bbf9dacd695773a8738f7?meta=false'; 

// Estado de la aplicación en memoria (Carrito)
let carrito = [];

/* ==========================================================================
   SELECCIÓN DE ELEMENTOS DEL DOM (Elementos clave del HTML)
   ========================================================================== */
const productosContainer = document.getElementById('productos-container');
const cartCountElement = document.getElementById('cart-count');
const cartItemsElement = document.getElementById('cart-items');
const cartTotalValueElement = document.getElementById('cart-total-value');
const btnCheckout = document.getElementById('btn-checkout');

/* ==========================================================================
   ACTIVIDAD 1: FETCH API (Obligatorio)
   ========================================================================== */

/**
 * Función asíncrona para obtener los productos de la cafetería desde la API
 */
async function obtenerProductosCafeteria() {
    try {
        // 1. Mostrar un indicador de carga inicial en la interfaz
        productosContainer.innerHTML = '<p class="loading-text">Consultando el menú del chef asíncronamente...</p>';

        // 2. Implementar el llamado a la API usando Fetch
        const respuesta = await fetch(API_URL);

        // 3. Verificar el estado de la respuesta HTTP antes de procesar los datos
        if (!respuesta.ok) {
            throw new Error(`Error en la solicitud HTTP. Código de estado: ${respuesta.status}`);
        }

        // 4. Transformar la respuesta binaria a un objeto JSON legible por JS
        const productos = await respuesta.json();

        // 5. Verificar la respuesta de la API en la consola (Requerimiento de evaluación)
        console.log("✅ Datos recibidos exitosamente de la API de Productos:", productos);

        // 6. Renderizar los productos en la interfaz gráfica si todo salió bien
        renderizarProductosHtml(productos);

    } catch (error) {
        // 7. Manejo y captura de errores en el bloque catch
        console.error("❌ Se detectó un error al consumir la Fetch API:", error.message);
        mostrarMensajeErrorUI(`No pudimos cargar los postres. Detalle del error: ${error.message}`);
    }
}

/**
 * Genera las tarjetas HTML dinámicamente utilizando interpolación de cadenas (Template Literals)
 * @param {Array} listaProductos - El arreglo de objetos de productos devuelto por la API
 */
function renderizarProductosHtml(listaProductos) {
    // Limpiamos el contenedor del loader
    productosContainer.innerHTML = '';

    // Validación elemental: Verificar que existan datos antes de iterar
    if (!listaProductos || listaProductos.length === 0) {
        productosContainer.innerHTML = '<p>No hay productos destacados disponibles hoy.</p>';
        return;
    }

    // Iteramos el arreglo y construimos las tarjetas dinámicamente
    listaProductos.forEach(producto => {
        const tarjeta = document.createElement('article');
        tarjeta.classList.add('card');

        // Estructura semántica inyectada al DOM con datos de la API
        tarjeta.innerHTML = `
            <header>
                <h3>${producto.nombre}</h3>
            </header>
            <img class="card--image" src="${producto.imagen}" alt="${producto.nombre}" width="300" height="200" loading="lazy">
            <p class="card--description">${producto.descripcion}</p>
            <p class="card--price">Precio: $${producto.precio.toLocaleString('es-CO')}</p>
            <div class="card--button-container">
                <button class="btn btn-primary btn-add-cart" data-id="${producto.id}">Pedir al Carrito</button>
            </div>
        `;

        // Añadimos la tarjeta construida al contenedor principal del DOM
        productosContainer.appendChild(tarjeta);
    });

    // Escuchamos los clics de los botones de agregar que acabamos de crear (Delegación de eventos)
    configurarEventosBotones(listaProductos);
}

/**
 * Muestra una alerta visual amigable dentro de la UI cuando la Fetch API falla
 */
function mostrarMensajeErrorUI(mensaje) {
    productosContainer.innerHTML = `
        <div class="api-error-card">
            <p><strong>☕ ¡Oh no! Algo interrumpió tu café...</strong></p>
            <p class="error-message-text">${mensaje}</p>
            <button class="btn btn-secondary" onclick="window.location.reload()">Reintentar conexión</button>
        </div>
    `;
}

/* ==========================================================================
   ACTIVIDAD 2: CARRITO DE COMPRAS (Opcional / Puntos Extra)
   ========================================================================== */

/**
 * Agrega los listeners dinámicos a los botones de compra inyectados
 */
function configurarEventosBotones(listaProductos) {
    const botonesAgregar = document.querySelectorAll('.btn-add-cart');
    
    botonesAgregar.forEach(boton => {
        boton.addEventListener('click', (event) => {
            const productoId = parseInt(event.target.getAttribute('data-id'));
            const productoSeleccionado = listaProductos.find(p => p.id === productoId);
            
            if (productoSeleccionado) {
                agregarProductoAlCarrito(productoSeleccionado);
            }
        });
    });
}

/**
 * Controla la lógica interna para añadir elementos al arreglo del carrito
 */
function agregarProductoAlCarrito(producto) {
    try {
        // Verificar si el producto ya existe en el carro para incrementar su cantidad
        const elementoExistente = carrito.find(item => item.id === producto.id);

        if (elementoExistente) {
            elementoExistente.cantidad += 1;
        } else {
            // Si es nuevo, lo añadimos con cantidad inicial de 1
            carrito.push({
                id: producto.id,
                nombre: producto.nombre,
                precio: producto.precio,
                cantidad: 1
            });
        }

        console.log(`🛒 Producto agregado: ${producto.nombre}. Estado actual del carrito:`, carrito);
        
        // Sincronizar y refrescar todos los componentes visuales de la UI
        actualizarInterfazCarrito();

    } catch (error) {
        console.error("Error al manipular la estructura del carrito:", error);
        alert("Ocurrió un problema inesperado al agregar el producto al carrito.");
    }
}

/**
 * Renderiza los cambios en el DOM tanto en el contador superior como en la lista detallada
 */
function actualizarInterfazCarrito() {
    // 1. Actualizar el indicador numérico flotante del menú de navegación
    const totalItems = carrito.reduce((acumulador, item) => acumulador + item.cantidad, 0);
    cartCountElement.textContent = totalItems;

    // 2. Controlar animación sutil si el contador es mayor a 0 (Efecto visual opcional)
    if (totalItems > 0) {
        cartCountElement.classList.add('cart-badge--active');
        btnCheckout.disabled = false;
    } else {
        cartCountElement.classList.remove('cart-badge--active');
        btnCheckout.disabled = true;
    }

    // 3. Renderizar la lista detallada de compras
    cartItemsElement.innerHTML = '';

    if (carrito.length === 0) {
        cartItemsElement.innerHTML = '<li class="empty-cart-message">Tu carrito está vacío. ¡Añade algún antojo!</li>';
        cartTotalValueElement.textContent = '0';
        return;
    }

    let precioTotalAcumulado = 0;

    carrito.forEach(item => {
        const subtotalProducto = item.precio * item.cantidad;
        precioTotalAcumulado += subtotalProducto;

        const li = document.createElement('li');
        li.classList.add('cart-item-element');
        li.innerHTML = `
            <div class="cart-item-details">
                <span class="cart-item-name"><strong>${item.nombre}</strong></span>
                <span class="cart-item-qty">x${item.cantidad}</span>
            </div>
            <div class="cart-item-pricing">
                <span>$${subtotalProducto.toLocaleString('es-CO')}</span>
                <button class="btn-remove-item" data-id="${item.id}" aria-label="Eliminar elemento">❌</button>
            </div>
        `;
        cartItemsElement.appendChild(li);
    });

    // 4. Pintar el valor total calculado matemáticamente en el DOM
    cartTotalValueElement.textContent = precioTotalAcumulado.toLocaleString('es-CO');

    // Configurar el evento de eliminación para los botones de la lista del carrito
    configurarBotonesEliminar();
}

/**
 * Añade la funcionalidad para remover unidades o productos del carro
 */
function configurarBotonesEliminar() {
    const botonesEliminar = document.querySelectorAll('.btn-remove-item');
    botonesEliminar.forEach(boton => {
        boton.addEventListener('click', (e) => {
            const idEliminar = parseInt(e.target.getAttribute('data-id'));
            // Filtramos o decrementamos en el array
            carrito = carrito.filter(item => item.id !== idEliminar);
            actualizarInterfazCarrito();
        });
    });
}

/* ==========================================================================
   DISPARADOR DE ARRANQUE (Inicialización al cargar el documento)
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
    // Arrancamos de inmediato la consulta asíncrona a la API externa
    obtenerProductosCafeteria();
    
    // Configurar acción del botón de pagar
    btnCheckout.addEventListener('click', () => {
        alert(`☕ ¡Pedido recibido! Prepararemos tus delicias de inmediato.\nTotal: $${cartTotalValueElement.textContent}`);
        carrito = [];
        actualizarInterfazCarrito();
    });
});