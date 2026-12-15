import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import { readFile } from 'node:fs/promises'

const localOcr = {
  'assets/receipt-worker.js':'tesseract.js/dist/worker.min.js',
  'assets/receipt-core.js':'tesseract.js-core/tesseract-core-lstm.wasm.js',
  'assets/ocr/eng.traineddata.gz':'@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz'
}
const receiptFiles = {
  name:'local-receipt-reader',
  async buildStart() {
    if(this.meta.watchMode) return
    for(const [fileName,path] of Object.entries(localOcr)) this.emitFile({type:'asset',fileName,source:await readFile(new URL('./node_modules/'+path,import.meta.url))})
  },
  configureServer(server){
    server.middlewares.use(async(req,res,next)=>{
      const key=req.url.slice(1)
      if(!Object.hasOwn(localOcr,key))return next()
      try{res.setHeader('Content-Type',key.endsWith('js')?'text/javascript':'application/octet-stream');res.end(await readFile(new URL('./node_modules/'+localOcr[key],import.meta.url)))}catch(err){next(err)}
    })
  }
}
const reviewReport = {
  name: 'transitops-review',
  apply: 'serve',
  configureServer(server) {
    server.middlewares.use('/__phase-one', async (request, response) => {
      response.setHeader('Content-Type', 'application/json')
      response.setHeader('Cache-Control', 'no-store')
      if (!['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(request.socket.remoteAddress)) {
        response.writeHead(403).end('{}')
        return
      }
      try {
        const report = await readFile(new URL('../scripts/.phase-one.json', import.meta.url), 'utf8')
        response.end(report)
      } catch {
        response.writeHead(404).end('{}')
      }
    })
  }
}

// https://vite.dev/config/
const demoPrivacy = {
  name: 'demo-privacy',
  apply: 'build',
  transformIndexHtml() {
    return [{
      tag: 'meta',
      attrs: {
        'http-equiv': 'Content-Security-Policy',
        content: "default-src 'self'; connect-src 'none'; script-src 'self' 'wasm-unsafe-eval'; worker-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; object-src 'none'; base-uri 'none'; form-action 'none'"
      },
      injectTo: 'head-prepend'
    }]
  }
}

export default defineConfig(({ mode }) => ({
  publicDir: mode === 'review' ? false : 'public',
  plugins: [react(), tailwindcss(), receiptFiles, reviewReport, mode === 'review' && demoPrivacy],
  build: { outDir: 'build', assetsInlineLimit: mode === 'review' ? 150000 : 4096 },
  server: {
    port: 3000,
    host: true,
    proxy: { '/api': 'http://127.0.0.1:5050' }
  }
}))
