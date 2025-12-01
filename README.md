# Letteo - Cartas de Pareja

Una aplicación minimalista para escribir y compartir cartas románticas cada semana con tu pareja.

## Características

- 💌 Escribe cartas semanales a tu pareja
- 🔒 Sistema de emparejamiento seguro
- 📸 Añade fotos a tus cartas
- ❤️ Reacciona a las cartas de tu pareja
- 📅 Historial de cartas pasadas
- 🎨 Diseño elegante y minimalista

## Tecnologías

- Next.js 16
- Firebase (Auth, Firestore, Storage)
- TypeScript
- Tailwind CSS

## Configuración

1. Clona el repositorio
2. Instala las dependencias: `npm install`
3. Crea un archivo `.env.local` con tus credenciales de Firebase:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=tu_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=tu_auth_domain
NEXT_PUBLIC_FIREBASE_PROJECT_ID=tu_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=tu_storage_bucket
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=tu_messaging_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=tu_app_id
```

4. Ejecuta el servidor de desarrollo: `npm run dev`

## Uso

1. Regístrate con tu cuenta de Google
2. Ve a Configuración (⚙️) para emparejar con tu pareja usando su email
3. Escribe tu carta semanal
4. Espera a que tu pareja también escriba
5. ¡Disfruta leyendo las cartas juntos!

## Licencia

MIT
