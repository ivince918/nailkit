import fs from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
const root = new URL('.', import.meta.url)
const groups = {
  signature: [
    'AHRPTWmfeV4V5obOeV-yUOjvvYLejgzRdiO3kpbDoHTuQ9-okkRiWQ7yplmVLTrtC4oR1sflDJxP9Pr0wPzcMTE-JW-zCxh3aCT0h9fVGH7k5WIuMRO__SeVGwq_Oz5cafGAXjyVIMiuDg',
    'AHRPTWlATXnNK4fbvEwfVGTLPsHL0dHnC0FFdGbVhHnwF-G8kbXoS8q_5WPh4yOqoG_yUh1Lr74IF17P2ointyKXAkXfDRUb1NZ_8mTXJLNjXOLLiF4L7Vf6XIgGlkJFOUUTRAxoNJ-A',
    'AHRPTWmrO2aIobqtg-KMcx3c_s51fJZ_ygyM_kRH2Z43ffujpHNFxcs0xK9DKcld0_G0L3eG_x1jMcGU-0lrrkMwSjLNnVsbvHYAZk70aDhnfSwDYK_hBdfdl6VfX_UFdNxKgtnWYkkgxQ',
    'AHRPTWniBGM5ydcseIwCxqMooTDDJau_7jk2EgQHcXez5W-j1mG1j_IL_DRxUm_dWOP2_2k7pWbxqlTlT8v2u34mPeIMm5Ad8py9Nd19Slh9Ym2cydZnr5BvdACG6wHL9ZlbUaVD3-7G',
    'AHRPTWn-M5OfkznhpcO3PTovYeVkG0--lmSoprbqktKHuX9fJLtjuYfoOFnnyRVwFccHgoEGHd3YeYBXcEXrUpmh6mxt4LFZZKBpJjzJXWfZJ03ifGqvWCFiXp7ZeBcfFV-aA9UPxisSrg',
    'AHRPTWnNcBR9i7JV6EC2AQczLJlLAVqiLBiwwpQ13WXelEvGSWGKl7pOW7IRhdoeYW-BvyPz66GnzaOonHsLcC4fpu3eJEsvLeyYjS_cAvTJi_dYIK_NSCwUf1SOQPQ8g34NLSEaUE0',
    'AHRPTWlZp90PzXzGdbPLf7RJAmOE4TE63K-EFZJswNFbxZyjfhcKqecF-gXdKLKhKaLn9oEpmzP03li0wSBTIF8BJMRwXHik3MSHFARn1FX9Greo_wUcN7_lv4cuWM2wS_tDbZ_7g5HbYA',
  ],
  bellagio: [
    'AHRPTWkfZhmoziVPKanb6HbQXkm-H77mfVeU2YVRN3phyCe0dZwpLieV0NPwnYggilTgiQttMn992i9n9UXdRM1yBHo3acuGcSnLAa4x9Tvc0plHjN-pGbLIBe-oNvrYwE-rGGOIt2Xz9A',
    'AHRPTWkagdKWOmE4a0bAXsC8Lvg9Ytzuh23dxhdEPUcAtIiZwipSy8hBTjN17TZG8MJw30FCfhzFRuaFNmTc1DrI3rino_kw_mr2mq-l-4fLIFjmCqRLCFwR3CeOm5mnnKWG0QgqYv4BAOUtKya1',
    'AHRPTWl9aOJJ2ihYhwbz7yRDhWmcLuedxl3DxqojyyS0o-sSLJbAGd_0AZmsWWSRnxXrEArFk58h-9fv5AYHCU08nMa3aKf8FUdF7ihyKG1i1GRHHDrq4BNDzoMynMj2Ud5u9IkuPV3EYVupeWw',
    'AHRPTWksEMzqFkCgIa5_aWTsd6avjouXL7mzIZo4JQ3eTn15K30-eSl0HpBhGYfbXKCCjA0c831fdZzVL35E4BzVT7odUSoAAQhWw5zeFhbTiIu1b-qsdJZDEaIT_ypnjcuMt2Xq0XhiEQ38xKs',
    'AHRPTWnkh0AVRSFS-w2XaojHxmJvtsSUohFcbzQ2tST00DXoGD1ETMI8JLIXv-9AzwDNy_TZQPJJe9MDLJHnrbtDd5SuhUQxfgvUtPKXNgo3NCwvZLLVcy9uG06cEMQqvS2UdC_Q1IbuOpnRzoQ',
    'AHRPTWkbPRpzPwoAFv27d8PxKvD8zMIknV2uWn9yzefC25fFFX0XGmYLV-4cvXQNKNwXmFtSflY2UxPYRt8ihS2J9Z2TayIx2DlTk6sdTgsHYY_LpjctMTuZ4t3noE8zI8RFj7U1prhA',
    'AHRPTWkwARPXQRHcquk8oIBDz9Uw9fpuwBgx_4ebCUXFTY51I6umawb6UYfm-gqRfx-1xKmTG2bw33ZXrqxX4hmxfX9D7s5luBOZVw5eM1nUEmPj0UZrH3AilKoVoDCkvpe3UXJIu9L_U77hm56O',
  ],
}
const manifest=[]
for(const [locationId,ids] of Object.entries(groups)) for(const [i,id] of ids.entries()) {
  const url=`https://lh3.googleusercontent.com/gps-cs-s/${id}=w2400-h2400-k-no`
  const file=`${locationId}-${i+1}.jpg`
  execFileSync('curl',['-fL','--max-time','25','-sS',url,'-o',new URL(file,root).pathname])
  manifest.push({locationId,file,url,attribution:`${locationId==='signature'?'Signature Nail Spa':'Bellagio Nails Spa'} · Google Maps`,sourceUrl:locationId==='signature'?'https://www.google.com/maps?cid=9589898982454186941':'https://www.google.com/maps?cid=15287164325555185933'})
  console.log(file)
}
await fs.writeFile(new URL('photos.json',root),JSON.stringify(manifest,null,2)+'\n')
