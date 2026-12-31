# Cómo funciona este sitio

Next.js exportado como sitio estático. Cada push a `main` compila y publica en GitHub Pages (`.github/workflows/deploy.yml`).

## Publicar un artículo

Hay dos formas. Las dos terminan en un archivo dentro de `content/blog/`.

### Desde el navegador

1. Entrar a <https://juanrodriguezmonti.github.io/admin/>.
2. Elegir "Sign In with Token". El token se crea en GitHub, en Settings > Developer settings > Fine-grained tokens:
   - Repository access: solo este repositorio.
   - Permissions: Contents, en "Read and write".
3. Crear o editar el artículo y guardar. Eso hace un commit en `main` y el sitio se actualiza solo.

El token queda guardado en ese navegador: no usarlo en una computadora compartida.

### Con un archivo

Crear `content/blog/mi-articulo.md`. El nombre del archivo es la URL: `/writings/mi-articulo/`.

```markdown
---
title: "Título del artículo"
date: "2026-01-31"
description: "Una o dos frases para el listado y los buscadores."
excerpt: "Opcional. Bajada grande debajo del título."
draft: true
---

El texto, en Markdown.
```

`title` y `date` son obligatorios. Con `draft: true` el artículo se ve en `pnpm dev` pero no se publica en el sitio. El repositorio es público, así que el archivo igual se puede leer en GitHub.

## Qué se puede escribir

- Markdown con tablas, y HTML si hace falta.
- Código con colores. Después del lenguaje se puede agregar título, números de línea y líneas resaltadas: ` ```python title="app/main.py" showLineNumbers {2,4-6} `
- Fórmulas en LaTeX entre `$$` y `$$`. Un solo `$` es un signo pesos común.
- Imágenes: se suben desde el CMS, o se copian a `public/uploads/` y se usan como `![Descripción](/uploads/foto.png)`.
- Componentes interactivos: `<CSVSDiagrams />` solo en una línea. Se registran en `components/article-body.tsx`.

## Desarrollo

```bash
pnpm install
pnpm dev
```

Hace falta pnpm 9, la misma versión que usa el deploy.

## Dónde está cada cosa

- `content/blog/`: artículos
- `lib/talks.ts`: charlas
- `content/digest/<tema>/AAAA-MM-DD.md`: digests diarios. Los escribe y publica todas las mañanas la tarea programada «Digest diario del sitio»; se corrigen o borran desde `/admin/`
- `lib/site.ts`: email y redes
- `components/sidebar.tsx`: presentación, libro y charlas de la columna lateral
- `app/globals.css`: colores y tipografía de los artículos
- `public/admin/config.yml`: campos del CMS
