const {spawn} = require('node:child_process')
const url = 'http://127.0.0.1:3187/'
async function online() {
  try {
    const response = await fetch(url, {signal: AbortSignal.timeout(1000)})
    return response.ok && (await response.text()).includes('FORMA')
  } catch {return false}
}
async function launch() {
  if (!(await online())) {
    const server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-p', '3187', '-H', '127.0.0.1'], {stdio:'inherit'})
    server.on('exit', code => {process.exitCode = code ?? 1})
    for (let i=0; i<35; i++) {
      await new Promise(resolve=>setTimeout(resolve,400))
      if(server.exitCode!==null) return
      if(await online())break
    }
    if(!(await online())) {console.error('Server unavailable. Check port 3187.');return}
  }
  console.log('FORMA  '+url)
  spawn('explorer.exe',[url],{stdio:'ignore',detached:true}).unref()
}
launch().catch(error=>{console.error(error);process.exitCode=1})
