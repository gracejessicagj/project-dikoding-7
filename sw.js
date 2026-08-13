importScripts('https://storage.googleapis.com/workbox-cdn/releases/6.4.1/workbox-sw.js');

if (workbox) {
  const rev = 'v9';
  workbox.precaching.precacheAndRoute([
    { url: '/index.html', revision: rev },
    { url: '/manifest.json', revision: rev },
    { url: '/assets/css/styles.css', revision: rev },
    { url: '/assets/js/core/app.js', revision: rev },
    { url: '/assets/js/core/config.js', revision: rev },
    { url: '/assets/js/core/utils.js', revision: rev },
    { url: '/assets/js/services/camera.service.js', revision: rev },
    { url: '/assets/js/services/detection.service.js', revision: rev },
    { url: '/assets/js/services/facts.service.js', revision: rev },
    { url: '/assets/js/ui/ui.handler.js', revision: rev },
  ]);
} else {
  console.log('Workbox could not be loaded.');
}
