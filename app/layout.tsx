import './base.css'
import './product.css'
import './desk.css'
export const metadata={title:'FORMA • Кухни на заказ',description:'Соберите кухню в 3D, подберите материалы и получите демонстрационный расчёт.'}
export const viewport={width:'device-width',initialScale:1,interactiveWidget:'resizes-content'}
export default function Layout({children}:{children:React.ReactNode}){
 return <html lang="ru"><head><link rel="preload" href="./manrope.ttf" as="font" type="font/ttf" crossOrigin="anonymous"/><style>{'@font-face{font-family:Manrope;src:url(./manrope.ttf) format("truetype");font-weight:200 800;font-display:swap}'}</style></head><body>{children}</body></html>
}
