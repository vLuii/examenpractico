// Nombre del cache
const cacheName = "mi-cache-v2";

// Archivos que se guardaran en cache
const cacheAssets = [
    'index.html',
    'pagina1.html',
    'pagina2.html',
    'pagina3.html',
    'styles.css',
    'app.js',
    'service-worker.js',
    'index.jpg',
    'logo1.png',
    'logo2.jpeg',
    'logo3.jpg',
    'offline.html'
];

// Instalacion del SW
self.addEventListener('install', (event) => {
    console.log('SW: Instalado');
    event.waitUntil(
        caches.open(cacheName).then((cache) => {
            console.log('SW: Cacheando archivos...');
            return cache.addAll(cacheAssets);
        })
        .then(() => self.skipWaiting())
        .catch((err) => console.log('Error al cachear archivos', err))
    );
});

// Activacion del SW
self.addEventListener('activate', (event) => {
    console.log('SW: activado');
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.filter(cache => cache !== cacheName)
                    .map(cache => {
                        console.log(`SW: Eliminando cache antigua: ${cache}`);
                        return caches.delete(cache);
                    })
            );
        })
    );
});

// Escuchar mensajes desde la pagina
self.addEventListener('message', (event) => {
    console.log('SW recibio:', event.data);
    
    if (event.data.type === 'mostrar-notificacion') {
        const permissionStatus = event.data.permissionStatus || 'desconocido';  // Obtiene el estado del permiso
        self.registration.showNotification('Notification Local', {
            //body: `Esta es una prueba de notificación sin servidor push. Estado del permiso: ${permissionStatus}.`,
            body: `Esta es una prueba de notificación sin servidor push. Estado del permiso: ${permissionStatus}.`,
            icon: 'index.jpg'
        });
    } else if (event.data === 'checkStatus') {
        // Responde con un mensaje de confirmación
        event.source.postMessage('statusOK');
    }
});


// Manejar peticiones de red con fallback offline
self.addEventListener('fetch', (event) => {
    if (
        event.request.url.includes('chrome-extension') || event.request.url.includes('favicon.ico')
    ) {
        return;
    }

    event.respondWith(
        fetch(event.request)
            .then((response) => {
                // Si la respuesta es valida, la devuelve y la guarda en cache dinamico
                const clone = response.clone();
                caches.open(cacheName).then((cache) => cache.put(event.request, clone));
                return response;
            })
            .catch(() => {
                // Si no hay red, buscar en cache
                return caches.match(event.request).then((response) => {
                    if (response) {
                        console.log('SW: Recurso desde la cache', event.request.url);
                        return response;
                    } else {
                        console.warn('SW: Mostrar pagina offline.');
                        return caches.match('offline.html');
                    }
                });
            })
    );
});
