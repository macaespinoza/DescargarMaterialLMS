const puppeteer = require('puppeteer-extra')
const StealthPlugin = require('puppeteer-extra-plugin-stealth')
const fs = require('fs')
const path = require('path')

// Usar el plugin stealth para evadir detección
puppeteer.use(StealthPlugin())

const config = {
  courseUrl: 'https://learning-pro.skillnest.com/course/view.php?id=6',
  outputDir: './pdfs-bootcamp',
  excluirTipos: ['forum', 'url'], // Excluir foros y URLs (clases online)

  // Puerto de debugging de Chrome
  debuggingPort: 9222
}

// Helper para delays
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms))

async function descargarMaterialCompleto() {
  if (!fs.existsSync(config.outputDir)) {
    fs.mkdirSync(config.outputDir, { recursive: true })
  }

  console.log('� Conectando a Chrome existente...')
  console.log(`   Puerto: ${config.debuggingPort}`)
  console.log('\n⚠️  IMPORTANTE:')
  console.log('   1. Debes tener Chrome abierto con: abrir-chrome.bat')
  console.log('   2. Debes estar logeado en la plataforma')
  console.log('   3. Mantén Chrome abierto durante todo el proceso\n')

  let browser
  try {
    // Conectar a la instancia de Chrome existente
    browser = await puppeteer.connect({
      browserURL: `http://localhost:${config.debuggingPort}`,
      defaultViewport: null
    })

    console.log('✅ Conectado a Chrome exitosamente\n')

    const pages = await browser.pages()
    let page

    // Buscar una página existente o crear una nueva
    if (pages.length > 0) {
      page = pages[0]
    } else {
      page = await browser.newPage()
    }

    console.log('📚 Accediendo al curso y extrayendo estructura...')

    await page.goto(config.courseUrl, {
      waitUntil: 'networkidle2',
      timeout: 60000
    })

    await delay(2000)

    // Verificar si estamos logeados
    const isLoggedIn = await page.evaluate(() => {
      return !document.querySelector('input[name="username"]') &&
        !window.location.href.includes('/login/')
    })

    if (!isLoggedIn) {
      console.log('\n⚠️  No se detectó sesión activa.')
      console.log('👉 Por favor, haz login manualmente en Chrome.')
      console.log('👉 Una vez logeado, presiona ENTER aquí...\n')

      await new Promise(resolve => {
        process.stdin.once('data', () => resolve())
      })

      await page.goto(config.courseUrl, {
        waitUntil: 'networkidle2',
        timeout: 60000
      })
    }

    console.log('✅ Sesión activa detectada\n')

    await delay(2000)

    await page.waitForSelector('.courseindex-section', { timeout: 10000 })

    // Expandir todas las secciones colapsadas
    await page.evaluate(() => {
      const collapseButtons = document.querySelectorAll('.courseindex-chevron[aria-expanded="false"]')
      collapseButtons.forEach((btn, index) => {
        setTimeout(() => btn.click(), index * 100)
      })
    })

    await delay(2000)

    // Extraer toda la estructura del curso
    const estructura = await page.evaluate((tiposExcluidos) => {
      const modulos = []
      const secciones = document.querySelectorAll('.courseindex-section')

      secciones.forEach((seccion, indexSeccion) => {
        const tituloSeccion = seccion.querySelector('.courseindex-link[data-for="section_title"]')
        const nombreModulo = tituloSeccion ? tituloSeccion.textContent.trim() : `Módulo ${indexSeccion + 1}`

        const items = []
        const enlaces = seccion.querySelectorAll('.courseindex-item[data-for="cm"] a.courseindex-link')

        enlaces.forEach((enlace, indexItem) => {
          const url = enlace.href
          const titulo = enlace.textContent.trim()

          // Verificar si la URL contiene algún tipo excluido
          let esExcluido = false
          tiposExcluidos.forEach(tipo => {
            if (url.includes(`/mod/${tipo}/`)) {
              esExcluido = true
            }
          })

          if (url && titulo && !esExcluido) {
            items.push({
              url: url,
              titulo: titulo,
              orden: indexItem + 1
            })
          }
        })

        if (items.length > 0) {
          modulos.push({
            nombre: nombreModulo,
            items: items,
            orden: indexSeccion + 1
          })
        }
      })

      return modulos
    }, config.excluirTipos)

    console.log(`\n✅ Estructura extraída: ${estructura.length} módulos encontrados`)
    console.log(`🚫 Tipos excluidos: ${config.excluirTipos.join(', ')}\n`)

    // Mostrar resumen
    let totalItems = 0
    estructura.forEach(modulo => {
      console.log(`📁 ${modulo.nombre}: ${modulo.items.length} items`)
      totalItems += modulo.items.length
    })
    console.log(`\n📊 Total de items a descargar: ${totalItems}\n`)

    if (totalItems === 0) {
      console.log('⚠️ No se encontraron items para descargar. Verifica la configuración.')
      return
    }

    // Descargar cada módulo
    let contadorGlobal = 1

    for (const modulo of estructura) {
      const nombreCarpeta = sanitizarNombre(modulo.nombre)
      const rutaCarpeta = path.join(config.outputDir, `${String(modulo.orden).padStart(2, '0')}_${nombreCarpeta}`)

      if (!fs.existsSync(rutaCarpeta)) {
        fs.mkdirSync(rutaCarpeta, { recursive: true })
      }

      console.log(`\n${'='.repeat(60)}`)
      console.log(`📂 Procesando: ${modulo.nombre}`)
      console.log(`${'='.repeat(60)}`)

      for (const item of modulo.items) {
        try {
          console.log(`\n[${contadorGlobal}/${totalItems}] 📥 Descargando: ${item.titulo}`)

          // Delay aleatorio para simular comportamiento humano (1-3 segundos)
          const randomDelay = 1000 + Math.random() * 2000
          await delay(randomDelay)

          await page.goto(item.url, {
            waitUntil: 'networkidle2',
            timeout: 60000
          })

          // Simular scroll
          await page.evaluate(() => {
            window.scrollTo(0, Math.random() * 500)
          })

          await delay(2000)

          const numeroItem = String(item.orden).padStart(3, '0')
          const nombreArchivo = `${numeroItem}_${sanitizarNombre(item.titulo)}.pdf`
          const rutaCompleta = path.join(rutaCarpeta, nombreArchivo)

          await page.pdf({
            path: rutaCompleta,
            format: 'A4',
            printBackground: true,
            margin: {
              top: '15mm',
              right: '15mm',
              bottom: '15mm',
              left: '15mm'
            }
          })

          console.log(`   ✓ Guardado: ${nombreArchivo}`)
          contadorGlobal++

        } catch (error) {
          console.error(`   ✗ Error en: ${item.titulo}`)
          console.error(`     Razón: ${error.message}`)
          contadorGlobal++
          continue
        }
      }
    }

    console.log('\n' + '='.repeat(60))
    console.log('🎉 ¡DESCARGA COMPLETADA!')
    console.log('='.repeat(60))
    console.log(`📊 Total de archivos descargados: ${totalItems}`)
    console.log(`📁 Ubicación: ${config.outputDir}`)
    console.log('='.repeat(60) + '\n')

  } catch (error) {
    console.error('\n❌ Error general:', error.message)

    if (error.message.includes('ECONNREFUSED') || error.message.includes('connect')) {
      console.error('\n💡 Solución:')
      console.error('   1. Ejecuta primero: abrir-chrome.bat')
      console.error('   2. Haz login en la plataforma')
      console.error('   3. Luego ejecuta: node descargar-material.js')
    }

    console.error(error.stack)
  } finally {
    if (browser) {
      // NO cerrar el browser, solo desconectar
      await browser.disconnect()
      console.log('\n✅ Desconectado de Chrome (Chrome permanece abierto)')
    }
  }
}

function sanitizarNombre(nombre) {
  return nombre
    .replace(/[/\\?%*:|"<>]/g, '-')
    .replace(/\[.*?\]/g, '')
    .replace(/\s+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_|_$/g, '')
    .substring(0, 100)
}

descargarMaterialCompleto()