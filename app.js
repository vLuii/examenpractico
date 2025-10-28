// Registrar Service Worker
if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("service-worker.js")
        .then((reg) => console.log("Service Worker registrado:", reg))
        .catch((err) => console.log("Error al registrar el Service Worker: ", err));
}

// Botón para verificar el estado de SW
document.getElementById("check").addEventListener("click", () => {
    if (navigator.serviceWorker.controller) {
        // Envía un mensaje al SW para verificar el estado
        navigator.serviceWorker.controller.postMessage("checkStatus");
        
        // Escucha la respuesta del SW
        navigator.serviceWorker.addEventListener("message", function handleResponse(event) {
            if (event.data === "statusOK") {
                alert("¡El Service Worker está funcionando correctamente!");
                console.log("Alerta: El Service Worker está activo y funcionando.");
            } else {
                alert("El Service Worker está activo, pero podría haber problemas.");
                console.error("Respuesta del SW:", event.data);
            }
            // Remueve el listener para evitar acumulaciones
            navigator.serviceWorker.removeEventListener("message", handleResponse);
        });
    } else {
        alert("El Service Worker aún no está activo. Intenta recargar la página.");
        console.warn("El Service Worker no está controlando la página.");
    }
});

// Solicitar permiso de notificación (si no se ha hecho)
if (Notification.permission === "default") {
    Notification.requestPermission().then((perm) => {
        if (perm === "granted") {
            console.log("Permiso de notificación concedido.");
        } else {
            console.log("Permiso de notificación denegado.");
        }
    });
}

// Botón para lanzar la notificación local
document.getElementById("btnNotificacion").addEventListener("click", () => {
    const permission = Notification.permission;
    
    if (permission === "granted") {
        // Permiso concedido, envía el mensaje al SW con el estado
        navigator.serviceWorker.controller.postMessage({
            type: "mostrar-notificacion",
            permissionStatus: "concedido"
        });
        console.log("Mensaje enviado al SW: Notificación con permiso concedido.");
    } else if (permission === "denied") {
        // Permiso denegado, envía un mensaje alternativo o muestra una alerta
        alert("El permiso de notificaciones está denegado. Por favor, habilítalo en la configuración del navegador.");
        console.warn("Permiso de notificaciones denegado.");
    } else {
        // Permiso en default, pide permiso primero
        Notification.requestPermission().then((perm) => {
            if (perm === "granted") {
                navigator.serviceWorker.controller.postMessage({
                    type: "mostrar-notificacion",
                    permissionStatus: "concedido"
                });
            } else {
                alert("El permiso de notificaciones fue denegado.");
                console.log("Permiso de notificaciones denegado después de la solicitud.");
            }
        });
    }
});