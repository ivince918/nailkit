import fs from 'node:fs/promises'
import path from 'node:path'
import { scaffoldSite, savePhotos, sitesDir } from '../../generator/scaffold.mjs'

const root = new URL('.', import.meta.url)
const slug = 'signature-bellagio-nail-spa'
const dir = path.join(sitesDir, slug)
await fs.mkdir(dir) // Do not overwrite an existing client site.
const booksy = 'https://booksy.com/en-us/1067489_bellagio-nail-spa_nail-salon_103417_american-canyon'
const sigMaps = `https://www.google.com/maps?cid=${BigInt('0x85162a50a90fd3bd')}`
const bellMaps = `https://www.google.com/maps?cid=${BigInt('0xd426eaf58fbda90d')}`
const services = (name, icon, items) => ({ name, icon, items })
const locations = [
  { id:'signature', name:'Signature Nail Spa', address:{line1:'950 Admiral Callaghan Ln',city:'Vallejo',state:'CA',zip:'94591',full:'950 Admiral Callaghan Ln, Vallejo, CA 94591'},phone:'+17076498989',phoneDisplay:'(707) 649-8989',mapsUrl:sigMaps,geo:{lat:38.1334102,lng:-122.2209516},bookingUrl:null,
    hours:Array.from({length:7},(_,day)=>({day,open:day===0?'10:00':day>=5?'09:00':'09:30',close:day===0?'18:00':'19:30'})),
    services:[services('Manicures','hand',['Manicure','Gel nails','Polish change']),services('Pedicures','footprints',['Pedicure','Manicure & pedicure']),services('Enhancements & art','palette',['Acrylic nails','Nail fill-in','Pink & white nails','Airbrush designs']),services('Beauty','sparkles',['Waxing','Eyelash extensions'])],
    factsSources:[sigMaps,'https://www.yelp.com/biz/signature-nail-spa-vallejo'] },
  { id:'bellagio', name:'Bellagio Nail Spa', address:{line1:'5055 Main St, Suite 104',city:'American Canyon',state:'CA',zip:'94503',full:'5055 Main St, Suite 104, American Canyon, CA 94503'},phone:'+17079806568',phoneDisplay:'(707) 980-6568',mapsUrl:bellMaps,geo:{lat:38.1805716,lng:-122.2537776},bookingUrl:booksy,bookingProvider:'Booksy',
    hours:Array.from({length:7},(_,day)=>({day,open:day===0?'10:00':'09:30',close:day===0?'18:00':'19:00'})),
    services:[services('Manicures','hand',['Basic Manicure','Deluxe Manicure','Gel Manicure','French Manicure']),services('Pedicures','footprints',['Basic Pedicure','Deluxe Pedicure','Golden Pedicure','Jelly Pedicure','Milk Bath Pedicure']),services('Enhancements','gem',['Acrylic with Gel Color (Full Set)','Acrylic with Gel Color (Refill)','Pink & White (Full Set)','Ombré Pink & White (Full Set)','Dipping Powder with Manicure']),services('Beauty','sparkles',['Eyelash Extensions','Individual Eyelashes','Eyebrow Waxing','Full Face Waxing']),services('Kids','heart',['Kids Manicure','Kids Pedicure','Kids Manicure and Pedicure'])],
    factsSources:[bellMaps,booksy] },
].map(location=>({...location,utcOffsetMinutes:-420,timeZone:'America/Los_Angeles',directionsUrl:`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(location.address.full)}`,showPrices:false,preview:true,bookingDelivery:'preview'}))

const manifest=JSON.parse(await fs.readFile(new URL('photos.json',root)))
const descriptions={
  'signature-1.jpg':'Purple stiletto nails with glitter, butterfly and crystal accents at Signature Nail Spa',
  'signature-2.jpg':'Pink nails with white line art, shared by Signature Nail Spa',
  'signature-3.jpg':'White French tips with delicate daisies and crystal details at Signature Nail Spa',
  'signature-4.jpg':'Bright neon French tips at Signature Nail Spa',
  'signature-5.jpg':'Emerald glitter tips with floral and butterfly details at Signature Nail Spa',
  'signature-6.jpg':'Signature Nail Spa storefront in Vallejo',
  'signature-7.jpg':'Orange and black Halloween nail art at Signature Nail Spa',
  'bellagio-2.jpg':'Powder-blue and white French manicure shared by Bellagio Nail Spa',
  'bellagio-3.jpg':'Pink and cobalt blue nail art shared by Bellagio Nail Spa',
  'bellagio-4.jpg':'Red-orange nail design shared by Bellagio Nail Spa',
  'bellagio-5.jpg':'Soft pink almond nails shared by Bellagio Nail Spa',
  'bellagio-6.jpg':'Black and white graphic French tips at Bellagio Nail Spa',
  'bellagio-7.jpg':'Pink glitter nails with ribbon designs at Bellagio Nail Spa',
}
const chosen=['signature-3.jpg','bellagio-5.jpg','signature-1.jpg','bellagio-2.jpg','signature-5.jpg','bellagio-3.jpg','signature-2.jpg','bellagio-4.jpg','signature-4.jpg','bellagio-6.jpg','signature-7.jpg','bellagio-7.jpg','signature-6.jpg']
const sourcePhotos=chosen.map(file=>({...manifest.find(p=>p.file===file),alt:descriptions[file]})).map(p=>({...p,sourceUrl:p.locationId==='signature'?sigMaps:bellMaps}))
const buffers=await Promise.all(sourcePhotos.map(async p=>({...p,data:await fs.readFile(new URL(p.file,root))})))
const photos=await savePhotos(path.join(dir,'public/photos'),buffers,'Signature & Bellagio')
photos.forEach((p,i)=>p.locationId=sourcePhotos[i].locationId)
locations[0].image=photos[12]
locations[1].image=photos[9]
const config={
  slug,name:'Signature & Bellagio',theme:'ivory-champagne',generatedAt:new Date().toISOString(),preview:true,bookingDelivery:'preview',photoSource:'google',placeholderImages:false,
  pages:{gallery:'/gallery/',book:'/book/'},locations,
  phone:null,phoneDisplay:null,address:{city:'Vallejo & American Canyon',state:'CA'},hours:[],services:[],bookingUrl:null,showRating:false,showPrices:false,reviews:[],why:[],amenities:[],social:{},
  hero:{showEyebrow:false,showStatus:false,showPhotoCredit:false,sub:'Your favorite little reset. Nail and beauty care in Vallejo and American Canyon.'},heroImage:photos[0],storyImage:photos[3],
  story:{title:'Two salons. One little ritual.',body:['A fresh color. A favorite shape. A little time set aside for yourself. Find your next nail moment at Signature Nail Spa in Vallejo or Bellagio Nail Spa in American Canyon.','From manicures and pedicures to nail enhancements, explore each salon’s menu and find the treatment that fits your day.','Visit Signature on Admiral Callaghan Lane, or Bellagio on Main Street. Choose your location, bring your inspiration, and plan your next visit.']},
  galleryTitle:'Find your next nail moment.',galleryBlurb:'A little inspiration, shared by our two salons.',showGalleryCredits:false,showImageCredits:false,photos:photos.slice(0,12),
  seo:{title:'Signature & Bellagio | Nail Spas in Vallejo & American Canyon',description:'Explore Signature Nail Spa in Vallejo and Bellagio Nail Spa in American Canyon. View nail looks, treatments, opening hours and ways to plan your visit.'},
}
await scaffoldSite(config)
await fs.mkdir(path.join(dir,'source-images'))
for(const photo of sourcePhotos) await fs.copyFile(new URL(photo.file,root),path.join(dir,'source-images',photo.file))
await fs.writeFile(path.join(dir,'public/_headers'),'/*\n  X-Robots-Tag: noindex, nofollow\n')
await fs.writeFile(path.join(dir,'import-report.json'),JSON.stringify({createdAt:config.generatedAt,sources:locations.map(({id,factsSources})=>({id,urls:factsSources})),photos:sourcePhotos,notes:['Both locations belong to the same owner according to the user.','Hours, addresses and phones verified in the live Google Maps listings.','Services verified on Signature Yelp and Bellagio Booksy; prices omitted pending owner confirmation.','Photos selected from each listing’s By owner gallery. Listing imagery is for the prospect preview; replace with owner-supplied originals before public launch.','No reviews or aggregate ratings are reproduced. Signature requests are preview-only; Bellagio links to the existing Booksy page.']},null,2)+'\n')
console.log(dir)
