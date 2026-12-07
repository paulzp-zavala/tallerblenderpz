# Taller Interactivo de Modelado 3D en Blender (Enfoque DUA)

Aplicación web educativa interactiva, responsive y accesible bajo los principios del **Diseño Universal para el Aprendizaje (DUA)**, diseñada para enseñanza de modelado 3D en Blender y lista para desplegarse en **GitHub Pages**.

**Docente Facilitador:** Ing. Paul Zavala

## Características Principales
- **Barra de Accesibilidad DUA:** Ajuste de tamaño de fuente (`A-`, `A`, `A+`), modo Alto Contraste, visualización opcional de atajos de teclado y lectura en voz alta en español (`Web Speech API`).
- **Secuencia Didáctica en 3 Fases:**
  1. **Anticipación:** Reconocimiento de ejes cartesianos (`XYZ = RGB`) y editores de la interfaz de Blender.
  2. **Construcción (3 Niveles Progresivos):**
     - *Nivel 1 (Básico):* Simulador 3D interactivo para practicar `Object/Edit Mode (Tab)`, `Mover (G)`, `Rotar (R)` y `Escalar (S)`.
     - *Nivel 2 (Intermedio):* Modelado paso a paso de una taza con `Inset (I)`, `Extrude (E)` y `Bevel (Ctrl+B)`.
     - *Nivel 3 (Avanzado):* Ordenamiento lógico de la pila de modificadores (`Mirror` → `Solidify` → `Subdivision Surface`).
  3. **Consolidación:** Estudio de caso práctico sobre flujo de trabajo limpio, topología de *Quads* y aplicación de escala (`Ctrl+A`).
- **Evaluación y Certificado PDF:** Cuestionario de 10 preguntas con retroalimentación inmediata y generación de certificado oficial en PDF firmado por el **Ing. Paul Zavala**.

## Cómo publicar en GitHub Pages
1. Crea un nuevo repositorio público en GitHub (ej. `taller-blender-dua`).
2. Sube los archivos `index.html`, `style.css`, `app.js` y `README.md` a la rama `main`.
3. En tu repositorio, ve a **Settings → Pages**.
4. En **Source**, selecciona `Deploy from a branch`, elige la rama `main` y la carpeta `/ (root)`, luego haz clic en **Save**.
5. En unos segundos tu taller estará en línea con HTTPS activo.
