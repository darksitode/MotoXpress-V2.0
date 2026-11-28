/* MotoXpress · Service Worker para notificaciones Push */
self.addEventListener('install',event=>{self.skipWaiting()});
self.addEventListener('activate',event=>{event.waitUntil(self.clients.claim())});
self.addEventListener('push',event=>{
  let data={};
  try{data=event.data?event.data.json():{}}catch(_){data={body:event.data?event.data.text():'Tenés una nueva solicitud.'}}
  const title=data.title||'MotoXpress · Nueva solicitud';
  const options={
    body:data.body||'Tenés una nueva solicitud. Abrí el panel para ver los detalles.',
    icon:data.icon||undefined,
    badge:data.badge||undefined,
    tag:data.tag||'motoxpress-new-ride',
    renotify:true,
    requireInteraction:true,
    vibrate:[250,120,250,120,400],
    data:{url:data.url||self.registration.scope}
  };
  event.waitUntil(self.registration.showNotification(title,options));
});
self.addEventListener('notificationclick',event=>{
  event.notification.close();
  const target=event.notification.data?.url||self.registration.scope;
  event.waitUntil((async()=>{
    const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});
    for(const client of windows){
      if('focus' in client){
        try{await client.navigate(target)}catch(_){}
        return await client.focus();
      }
    }
    if(self.clients.openWindow)return await self.clients.openWindow(target);
  })());
});
self.addEventListener('pushsubscriptionchange',event=>{
  // Android/Chrome puede renovar una suscripción. El usuario puede reactivar Push desde el panel.
  event.waitUntil(Promise.resolve());
});
