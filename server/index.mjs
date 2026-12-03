import express from 'express'
import {resolve} from 'node:path'
import handler from './sync.mjs'
const app=express();app.disable('x-powered-by');app.use('/api/sync',express.json({limit:'1mb'}));app.all('/api/sync',handler);app.use('/api',(_req,res)=>res.sendStatus(404));app.use(express.static(resolve('dist')));app.listen(Number(process.env.PORT||3000),'127.0.0.1',()=>console.log('Uai Cicloviagem: servidor local iniciado'))
