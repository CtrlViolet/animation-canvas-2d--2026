// ========================================
// CONFIGURACIÓN INICIAL DEL CANVAS
// ========================================

const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

// Dimensiones por defecto
let window_width = 800;
let window_height = 500;

// Establecer dimensiones iniciales
function setCanvasDimensions() {
    // Obtener valores de los inputs
    let inputAncho = parseInt(document.getElementById("anchoCanvas").value);
    let inputAlto = parseInt(document.getElementById("altoCanvas").value);
    
    window_width = inputAncho;
    window_height = inputAlto;
    
    canvas.width = window_width;
    canvas.height = window_height;
}

setCanvasDimensions();

let circles = [];

// ========================================
// FÍSICA Y PARÁMETROS
// ========================================

let gravedad = 0.4;
let rebote = 0.92;
let friccion = 0.999;

// ========================================
// CLASE CIRCLE CON EFECTO GLASSMORPHISM
// ========================================

class Circle {
    constructor(x, y, radius, dx, dy, tipo) {
        this.posX = x;
        this.posY = y;
        this.radius = radius;
        this.dx = dx;
        this.dy = dy;
        this.tipo = tipo;
        this.hue = Math.random() * 360;
    }

    draw(ctx) {
        ctx.beginPath();
        
        // Crear gradiente radial para efecto glassmorphism
        let gradient = ctx.createRadialGradient(
            this.posX - this.radius * 0.3, 
            this.posY - this.radius * 0.3, 
            this.radius * 0.1,
            this.posX, 
            this.posY, 
            this.radius
        );
        
        // Colores glassmorphism con transparencia
        gradient.addColorStop(0, `hsla(${this.hue}, 100%, 85%, 0.7)`);
        gradient.addColorStop(0.5, `hsla(${this.hue}, 100%, 65%, 0.4)`);
        gradient.addColorStop(1, `hsla(${this.hue}, 100%, 45%, 0.15)`);
        
        ctx.fillStyle = gradient;
        
        // Borde con efecto glow
        ctx.strokeStyle = `hsla(${this.hue}, 100%, 70%, 0.8)`;
        ctx.lineWidth = 2;
        
        ctx.arc(this.posX, this.posY, this.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        
        // Efecto de brillo adicional
        let highlightGradient = ctx.createRadialGradient(
            this.posX - this.radius * 0.4,
            this.posY - this.radius * 0.4,
            0,
            this.posX,
            this.posY,
            this.radius * 0.6
        );
        
        highlightGradient.addColorStop(0, `hsla(${this.hue + 20}, 100%, 100%, 0.4)`);
        highlightGradient.addColorStop(1, `hsla(${this.hue + 20}, 100%, 100%, 0)`);
        
        ctx.fillStyle = highlightGradient;
        ctx.fill();
        
        ctx.closePath();
    }

    update(ctx) {
        this.draw(ctx);
        
        // 🪐 ASTEROIDES (sin gravedad)
        if (this.tipo !== "asteroides") {
            this.dy += gravedad;
        }

        // Colisión con suelo
        if (this.posY + this.radius >= window_height) {
            this.posY = window_height - this.radius;
            this.dy *= -rebote;
            
            // 🔥 Rebotes adicionales
            if (this.tipo === "superrebote") {
                this.dy *= 1.1;
            }
        }

        // Colisión con techo
        if (this.posY - this.radius <= 0) {
            this.posY = this.radius;
            this.dy *= -rebote;
        }

        // Colisión con paredes
        if (this.posX + this.radius >= window_width || this.posX - this.radius <= 0) {
            this.dx *= -rebote;
            
            // 🔥 Rebote extra lateral
            if (this.tipo === "superrebote") {
                this.dx *= 1.05;
            }
            
            // Ajustar posición para evitar salir del canvas
            if (this.posX + this.radius >= window_width) {
                this.posX = window_width - this.radius;
            } else if (this.posX - this.radius <= 0) {
                this.posX = this.radius;
            }
        }

        // ASTEROIDES: movimiento libre con fricción
        if (this.tipo === "asteroides") {
            this.dx *= 0.999;
            this.dy *= 0.999;
        }

        // Aplicar fricción general
        this.dx *= friccion;
        this.dy *= friccion;

        // Actualizar posición
        this.posX += this.dx;
        this.posY += this.dy;
    }
}

// ========================================
// CREAR CÍRCULOS CON DIFERENTES EFECTOS
// ========================================

function crearCirculos(cantidad) {
    let efecto = document.getElementById("efecto").value;
    circles = [];

    for (let i = 0; i < cantidad; i++) {
        let radius = Math.random() * 20 + 12;
        let x, y, dx, dy;

        // 💥 EXPLOSIÓN desde el centro
        if (efecto === "explosion") {
            x = window_width / 2;
            y = window_height / 2;
            let angle = Math.random() * Math.PI * 2;
            let speed = Math.random() * 12 + 8;
            dx = Math.cos(angle) * speed;
            dy = Math.sin(angle) * speed;
        }

        // 🌧️ LLUVIA desde arriba
        if (efecto === "lluvia") {
            x = Math.random() * window_width;
            y = -radius;
            dx = (Math.random() - 0.5) * 3;
            dy = Math.random() * 8 + 10;
        }

        // 🪐 ASTEROIDES movimiento libre
        if (efecto === "asteroides") {
            x = Math.random() * window_width;
            y = Math.random() * window_height;
            dx = (Math.random() - 0.5) * 6;
            dy = (Math.random() - 0.5) * 6;
        }

        // 🏀 SUPER REBOTE extremo
        if (efecto === "superrebote") {
            x = Math.random() * window_width;
            y = Math.random() * window_height / 2;
            dx = (Math.random() - 0.5) * 12;
            dy = Math.random() * 8 + 6;
        }

        circles.push(new Circle(x, y, radius, dx, dy, efecto));
    }
}

// ========================================
// APLICAR CAMBIOS DE TAMAÑO Y PARÁMETROS
// ========================================

function aplicarCambios() {
    let cantidad = parseInt(document.getElementById("cantidad").value);
    let ancho = parseInt(document.getElementById("anchoCanvas").value);
    let alto = parseInt(document.getElementById("altoCanvas").value);

    // Validar rangos
    cantidad = Math.max(1, Math.min(100, cantidad));
    ancho = Math.max(300, Math.min(1400, ancho));
    alto = Math.max(300, Math.min(800, alto));

    // Actualizar valores en inputs
    document.getElementById("cantidad").value = cantidad;
    document.getElementById("anchoCanvas").value = ancho;
    document.getElementById("altoCanvas").value = alto;

    // Actualizar dimensiones del canvas
    window_width = ancho;
    window_height = alto;
    canvas.width = window_width;
    canvas.height = window_height;

    // Recrear círculos con nueva cantidad
    crearCirculos(cantidad);
}

// ========================================
// ANIMACIÓN PRINCIPAL
// ========================================

function animate() {
    requestAnimationFrame(animate);

    // Limpiar canvas con efecto degradado
    const gradient = ctx.createLinearGradient(0, 0, 0, window_height);
    gradient.addColorStop(0, "rgba(20, 25, 40, 0.2)");
    gradient.addColorStop(1, "rgba(25, 20, 45, 0.2)");
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, window_width, window_height);

    // Actualizar todos los círculos
    circles.forEach(c => c.update(ctx));
}

// ========================================
// EVENT LISTENERS
// ========================================

// Botón de aplicar cambios
document.getElementById("btnAplicar").addEventListener("click", aplicarCambios);

// Enter en inputs para aplicar cambios
document.getElementById("cantidad").addEventListener("keypress", (e) => {
    if (e.key === "Enter") aplicarCambios();
});

document.getElementById("anchoCanvas").addEventListener("keypress", (e) => {
    if (e.key === "Enter") aplicarCambios();
});

document.getElementById("altoCanvas").addEventListener("keypress", (e) => {
    if (e.key === "Enter") aplicarCambios();
});

// Cambio de efecto
document.getElementById("efecto").addEventListener("change", () => {
    let cantidad = parseInt(document.getElementById("cantidad").value);
    crearCirculos(cantidad);
});

// Redimensionamiento de ventana para responsividad
window.addEventListener("resize", () => {
    // Mantener proporciones al redimensionar
    setTimeout(() => {
        setCanvasDimensions();
        let cantidad = circles.length;
        crearCirculos(cantidad);
    }, 250); // Esperar a que termine el evento de resize
});

// ========================================
// INICIALIZACIÓN
// ========================================

crearCirculos(10);
animate();