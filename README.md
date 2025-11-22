# 📚 Descargador de Material - Instrucciones

## 🚀 Cómo usar (MÉTODO RECOMENDADO)

### Paso 1: Abrir Chrome con debugging
```bash
# Ejecuta este archivo:
abrir-chrome.bat
```

Esto abrirá Chrome con remote debugging habilitado en el puerto 9222.

### Paso 2: Hacer login
1. En el Chrome que se abrió, ve a la plataforma
2. Haz login normalmente
3. Navega hasta el curso si quieres

### Paso 3: Ejecutar el descargador
```bash
node descargar-material.js
```

El script se conectará al Chrome que ya tienes abierto y comenzará a descargar.

## 📁 Ubicación de archivos descargados

Los PDFs se guardarán en:
```
./pdfs-bootcamp/
├── 01_Modulo_1/
│   ├── 001_archivo.pdf
│   ├── 002_archivo.pdf
│   └── ...
├── 02_Modulo_2/
└── ...
```

## ⚙️ Configuración

Puedes modificar la configuración en `descargar-material.js`:

```javascript
const config = {
  courseUrl: 'https://learning-pro.skillnest.com/course/view.php?id=6',
  outputDir: './pdfs-bootcamp',
  excluirTipos: ['forum', 'url'], // Tipos de recursos a excluir
  debuggingPort: 9222
}
```

## ❌ Solución de problemas

### Error: ECONNREFUSED
- **Causa**: Chrome no está abierto con debugging
- **Solución**: Ejecuta `abrir-chrome.bat` primero

### Error: No se detectó sesión activa
- **Causa**: No estás logeado
- **Solución**: Haz login manualmente en Chrome y presiona ENTER

### Chrome ya está abierto
- **Solución**: Cierra todas las ventanas de Chrome y ejecuta `abrir-chrome.bat`

## 🔧 Comandos útiles

```bash
# Instalar dependencias
npm install

# Abrir Chrome con debugging
abrir-chrome.bat

# Ejecutar descargador
node descargar-material.js
```

## 📝 Notas

- ✅ Usa tu sesión existente de Chrome
- ✅ No necesitas cerrar Chrome después
- ✅ Puedes ver el progreso en tiempo real
- ✅ Los archivos se nombran automáticamente
- ✅ Se organizan por módulos
