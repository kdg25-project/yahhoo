import { useEffect, useState, type SyntheticEvent } from 'react'

import type { ArticleSummary } from '../server/article-schema.js'

type ArticleImageProps = {
  article: Pick<ArticleSummary, 'id' | 'thumbnail' | 'category'>
  className?: string
  onIllustrationChange?: (usesIllustration: boolean) => void
}

type Scene = {
  skyStart: string
  skyEnd: string
  sun: string
  far: string
  near: string
  forest: string
  feature: string
  poster?: string
}

const sceneById: Record<string, Scene> = {
  'condition-forecast-check': poster(takaoPoster()),
  'condition-mountain-note': poster(mapPoster()),
  'condition-trail-note': poster(trailPoster()),
  'season-leaves': poster(autumnPoster()),
  'season-snow': poster(snowPoster()),
  'season-sunrise': scene('#5d719d', '#f4ae88', '#ffdb86', '#8c95b1', '#4d5e82', '#294367', sunriseClouds()),
  'beginner-low-mountain': scene('#d5efdd', '#fbf1c8', '#ffd27d', '#a8bb7e', '#607d53', '#35593e', easyTrail()),
  'beginner-manners': scene('#d7eff1', '#f8f0c8', '#ffd77d', '#94b9a2', '#4f795e', '#2d5846', walkingPair()),
  'beginner-packing': scene('#e2eef4', '#f7eac8', '#ffd687', '#a6b39a', '#67745a', '#3b5945', backpack()),
  'meal-curry-udon': scene('#f4d29f', '#f8eee0', '#ffd179', '#b89e78', '#786956', '#4f4d42', cookingPot()),
  'meal-hot-drink': scene('#e5cad1', '#f9e7c7', '#ffd68e', '#9a8b91', '#675a65', '#453c4d', steamingMug()),
  'meal-simple-snack': scene('#e6e8ae', '#f9efd6', '#ffdc86', '#a3a475', '#5f7352', '#385641', picnic()),
  'gear-lighting': scene('#263958', '#7d8aae', '#ffd584', '#53617b', '#334159', '#172b42', headlamp()),
  'gear-pack': scene('#c9e6df', '#f1e7b2', '#ffd572', '#8eab91', '#52755d', '#315544', pack()),
  'gear-rainwear': scene('#8db4cb', '#d5e8e2', '#f6e69d', '#6f9a9c', '#427071', '#234d59', rainJacket()),
  'after-hike-local-food': scene('#f2c58e', '#fbebc7', '#ffcf76', '#bd935c', '#7a6246', '#4c4437', localMeal()),
  'after-hike-museum': scene('#d7dee2', '#f6e6be', '#ffd67e', '#a5a4a0', '#6f716d', '#4c514f', museum()),
  'after-hike-onsen': scene('#c3e7e1', '#f9e7c6', '#ffd882', '#8bb6a6', '#527c72', '#2f5b55', hotSpring()),
  'rumor-cloud-cafe': scene('#cce8ef', '#f9e7bf', '#ffe092', '#a9c2c4', '#678b87', '#3d6766', cloudCafe()),
  'rumor-echo': scene('#a7c8d6', '#f1e4bd', '#ffe295', '#779aa5', '#426a78', '#294e61', echoRings()),
  'rumor-singing-stone': scene('#d5c7df', '#f4dfbf', '#ffdb89', '#a792ae', '#715f80', '#493e60', singingStone()),
}

const sceneByCategory: Record<ArticleSummary['category'], Scene> = {
  condition: sceneById['condition-forecast-check'],
  season: sceneById['season-sunrise'],
  beginner: sceneById['beginner-low-mountain'],
  meal: sceneById['meal-curry-udon'],
  gear: sceneById['gear-pack'],
  'after-hike': sceneById['after-hike-onsen'],
  rumor: sceneById['rumor-cloud-cafe'],
}

function scene(skyStart: string, skyEnd: string, sun: string, far: string, near: string, forest: string, feature: string): Scene {
  return { skyStart: skyStart.trim(), skyEnd, sun, far, near, forest, feature }
}

function poster(markup: string): Scene {
  return { skyStart: '', skyEnd: '', sun: '', far: '', near: '', forest: '', feature: '', poster: markup }
}

function svgData(sceneData: Scene) {
  if (sceneData.poster) return `data:image/svg+xml;utf8,${encodeURIComponent(sceneData.poster)}`
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 400" fill="none">
    <defs>
      <linearGradient id="sky" x1="360" y1="0" x2="360" y2="330" gradientUnits="userSpaceOnUse"><stop stop-color="${sceneData.skyStart}"/><stop offset="1" stop-color="${sceneData.skyEnd}"/></linearGradient>
      <linearGradient id="ground" x1="360" y1="210" x2="360" y2="400" gradientUnits="userSpaceOnUse"><stop stop-color="${sceneData.near}"/><stop offset="1" stop-color="${sceneData.forest}"/></linearGradient>
      <filter id="blur"><feGaussianBlur stdDeviation="11"/></filter>
    </defs>
    <rect width="720" height="400" fill="url(#sky)"/>
    <circle cx="568" cy="88" r="46" fill="${sceneData.sun}" opacity=".94"/>
    <path d="M-40 188C47 158 109 186 190 173c85-14 131-73 236-47 86 21 118-2 174-14 57-12 95 8 160 35v110H-40Z" fill="#fff" opacity=".2" filter="url(#blur)"/>
    <path d="M-10 254C76 175 150 192 209 149c56-41 69-111 139-101 62 9 70 78 131 85 65 7 96-69 171-42 35 12 61 32 90 48v261H-10Z" fill="${sceneData.far}" opacity=".72"/>
    <path d="M-20 334C49 292 95 203 160 210c49 5 72 86 119 57 46-29 60-154 124-151 63 3 64 120 116 128 48 8 78-74 126-59 44 14 63 78 95 88v147H-20Z" fill="url(#ground)"/>
    <path d="M0 342c69-43 132-4 190-3 85 1 97-62 179-48 70 11 105 64 179 25 63-34 99 10 172 12v72H0Z" fill="${sceneData.forest}" opacity=".72"/>
    <g fill="${sceneData.forest}"><path d="m20 250 31 101H-9zM68 224l39 127H29zM614 238l41 121h-82zM666 213l46 139h-92zM575 266l29 89h-58z"/></g>
    ${sceneData.feature}
  </svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

function takaoPoster() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 400" fill="none">
    <defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="400"><stop stop-color="#9bd8ee"/><stop offset="1" stop-color="#fff0cb"/></linearGradient><linearGradient id="m" x1="334" y1="120" x2="430" y2="390"><stop stop-color="#527f83"/><stop offset="1" stop-color="#193e43"/></linearGradient><filter id="g"><feGaussianBlur stdDeviation="15"/></filter></defs>
    <rect width="720" height="400" fill="url(#s)"/><circle cx="586" cy="76" r="49" fill="#ffd776"/>
    <g fill="#fff" opacity=".68" filter="url(#g)"><path d="M-10 116c39-31 93-23 115 6 32-33 103-13 98 33H-10z"/><path d="M407 150c28-31 79-20 90 8 30-28 92-4 78 34H382z"/></g>
    <path d="M0 252C70 194 105 225 166 180c62-46 78-111 144-91 42 13 61 61 101 64 72 6 99-83 171-38 38 24 70 55 138 66v159H0Z" fill="#8db5bd" opacity=".76"/>
    <path d="M-10 351C44 271 130 235 182 246c51 11 75-91 137-128 70-42 119 29 139 99 17 56 78 48 112 3 36-47 91-27 150 9v171H-10Z" fill="url(#m)"/>
    <path d="M0 376c63-46 119-20 179-33 69-15 97-53 158-32 82 29 124 75 211 35 71-33 117-4 172 9v25H0Z" fill="#153d3e"/>
    <g fill="#1e5050"><path d="m0 280 31 103H-31zM43 250l39 133H4zM89 284l29 99H60zM635 264l42 126h-84zM681 234l46 156h-92zM596 293l31 97h-62z"/></g>
    <g stroke="#4f5154" stroke-width="4"><path d="M-28 44C150 88 323 130 748 187"/><path d="M-28 53C152 97 325 139 748 196"/></g>
    <g transform="translate(302 106)"><path d="M36 3v24M49 3v24" stroke="#40464b" stroke-width="7"/><circle cx="36" cy="1" r="7" fill="#252f34"/><circle cx="49" cy="1" r="7" fill="#252f34"/><path d="M5 28h76l-9 59H14z" fill="#bf403e"/><path d="M12 34h61l-6 26H18z" fill="#9bd7e7"/><path d="M43 34v26M15 65h54" stroke="#6c292d" stroke-width="4"/><path d="M1 28h84" stroke="#fff0c0" stroke-width="4"/></g>
    <g fill="#d7e9e5" opacity=".75"><circle cx="226" cy="315" r="3"/><circle cx="243" cy="300" r="2"/><circle cx="261" cy="324" r="3"/><circle cx="486" cy="322" r="3"/><circle cx="502" cy="306" r="2"/></g>
  </svg>`
}

function mapPoster() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 400" fill="none"><defs><linearGradient id="b" x2="0" y2="1"><stop stop-color="#c9e9ea"/><stop offset="1" stop-color="#f7e6b3"/></linearGradient><filter id="h"><feGaussianBlur stdDeviation="13"/></filter></defs><rect width="720" height="400" fill="url(#b)"/><circle cx="568" cy="70" r="42" fill="#ffe192"/><path d="M0 280C110 218 158 285 250 239c94-47 154 23 249-9 77-26 118 15 221-22v192H0z" fill="#8ba99d" opacity=".62"/><g transform="translate(120 50) rotate(-6 230 145)"><path d="m20 67 168-42 150 38 172-36v213l-170 39-152-38-168 40z" fill="#fcf8e7"/><path d="m188 25v216m152-178v216" stroke="#75a7a1" stroke-width="6"/><path d="M55 204c55-83 109-28 154-92s105-3 151-61 90-11 122-49" stroke="#d76b55" stroke-width="10" fill="none" stroke-linecap="round"/><path d="m45 236 38-30 26 40 47-20 39 28 37-54 38 39 42-24 47 37 44-69 40 25 45-47" stroke="#56816d" stroke-width="8" fill="none"/></g><g transform="translate(498 222)"><circle r="71" fill="#2f6670"/><circle r="57" fill="#f7ebc2"/><path d="M0-49 18 0 0 49-18 0Z" fill="#cf5145"/><path d="M-49 0 0 18 49 0 0-18Z" fill="#3d8e96"/><circle r="10" fill="#2f6670"/></g><g fill="#fff" opacity=".55" filter="url(#h)"><path d="M0 118c61-49 137-28 151 23H0z"/></g></svg>`
}

function trailPoster() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 400" fill="none"><defs><linearGradient id="a" x2="0" y2="1"><stop stop-color="#d8eff1"/><stop offset="1" stop-color="#f9edbd"/></linearGradient></defs><rect width="720" height="400" fill="url(#a)"/><path d="M0 286c101-80 164-34 251-89 93-59 146 11 230-42 79-49 155-10 239-61v306H0z" fill="#759b7a" opacity=".66"/><path d="M0 365c93-126 165-63 247-118 61-41 66-124 140-126 88-1 98 119 164 104 67-15 89-90 169-82v257H0z" fill="#3d6955"/><path d="M267 400c-5-65 27-88 70-112 31-17 22-69 55-111l35 21c-27 39-21 84-53 104-42 27-55 55-54 98Z" fill="#e4cf8b"/><g transform="translate(326 80)"><path d="M34 30v222" stroke="#704c31" stroke-width="17"/><path d="m33 34 170 48-170 43z" fill="#dbac54"/><path d="m31 126-157 48 157 38z" fill="#e3bf67"/><path d="m62 54 40 20-40 14m-57 66-40 19 40 12" stroke="#fff5c9" stroke-width="8" fill="none" stroke-linecap="round"/></g><g fill="#274f42"><path d="m42 226 37 132H5zM94 263l30 95H64zM638 231l43 128h-86zM683 258l35 101h-70z"/></g><circle cx="587" cy="70" r="39" fill="#ffe29a"/></svg>`
}

function autumnPoster() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 400" fill="none"><defs><linearGradient id="a" x2="0" y2="1"><stop stop-color="#f6bf78"/><stop offset="1" stop-color="#f8e1ae"/></linearGradient></defs><rect width="720" height="400" fill="url(#a)"/><circle cx="561" cy="76" r="48" fill="#fff0a8"/><path d="M0 291c91-72 172-35 250-89 69-48 133 10 205-27 94-47 164 15 265-37v262H0z" fill="#9b674a" opacity=".66"/><path d="M0 359c82-50 126-24 210-52 91-30 105-105 187-83 91 24 141 91 235 64 51-15 65-28 88-30v142H0z" fill="#723b34"/><path d="M-12 40c177 13 247 74 335 209" stroke="#613934" stroke-width="22" stroke-linecap="round"/><g fill="#b84530"><path d="m81 63 24 23 34-9-18 30 22 28-35-8-21 31-4-35-36-9 31-17zM183 109l22 21 31-8-17 27 20 26-31-7-19 28-3-32-33-8 29-16zM281 164l21 20 31-8-17 28 19 25-31-7-18 28-4-32-32-8 29-16z"/></g><g fill="#e99a38"><path d="m44 169 16 17 26-8-14 25 16 20-26-6-15 26-4-28-27-8 25-13zM149 206l17 17 25-7-14 23 16 21-27-7-14 25-4-28-27-7 25-14zM389 231l16 16 24-6-13 22 15 19-25-6-14 24-3-26-26-7 24-13z"/></g></svg>`
}

function snowPoster() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 400" fill="none"><defs><linearGradient id="a" x2="0" y2="1"><stop stop-color="#9fd7f0"/><stop offset="1" stop-color="#f7fbff"/></linearGradient><linearGradient id="m" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#f9ffff"/><stop offset="1" stop-color="#7395b6"/></linearGradient></defs><rect width="720" height="400" fill="url(#a)"/><circle cx="570" cy="76" r="36" fill="#fff5c2"/><path d="M0 282C116 246 172 154 266 168c72 10 91 92 168 78 91-17 135-116 286-59v213H0z" fill="#a9c5db" opacity=".7"/><path d="m95 347 177-215 76 111 68-70 183 174z" fill="url(#m)"/><path d="m272 132 76 111 30-31-39 21-36-62-33 37-28-18z" fill="#fff"/><path d="m416 173 183 174-92-53-55 10-30-50-31 25-39-38z" fill="#edf8ff"/><g fill="#eaf8ff"><path d="m58 237 43 130H15zM612 234l49 148h-98zM664 270l35 112h-70z"/></g><g fill="#fff" opacity=".74"><circle cx="146" cy="73" r="5"/><circle cx="221" cy="113" r="4"/><circle cx="430" cy="76" r="5"/><circle cx="492" cy="132" r="4"/><circle cx="650" cy="111" r="5"/></g></svg>`
}

function cableCar() { return '<g stroke="#fff7df" stroke-width="4" opacity=".85"><path d="M99 69 417 203"/><path d="M190 108v50"/><rect x="166" y="145" width="50" height="34" rx="7" fill="#355977" stroke="none"/><path d="M230 124v43"/><rect x="205" y="154" width="50" height="34" rx="7" fill="#355977" stroke="none"/></g>' }
function mapAndCompass() { return '<g transform="translate(438 205) rotate(-8)"><path d="m0 20 104-19 96 26-105 18z" fill="#f7f1dc"/><path d="m55 11 5 36m70-42 6 34" stroke="#74a5ae" stroke-width="4"/><circle cx="157" cy="32" r="25" fill="#d85f50"/><path d="m157 12 10 20-10 20-10-20z" fill="#fff7de"/></g>' }
function trailSign() { return '<g transform="translate(430 190)"><path d="M45 10v120" stroke="#6b4d36" stroke-width="12"/><path d="m44 25 92 26-92 22z" fill="#e8c16e"/><path d="m43 78-84 27 84 18z" fill="#e8c16e"/></g>' }
function mapleLeaves() { return '<g fill="#bc4a32"><path d="m512 95 14 20 24-5-15 20 15 19-25-5-13 21-3-24-25-5 22-12z"/><path d="m107 119 11 16 20-4-12 16 12 15-21-4-10 18-3-20-21-4 19-10z"/></g><g fill="#e7a23b"><path d="m603 187 12 18 22-4-14 18 13 16-22-5-11 20-3-23-22-5 20-11z"/></g>' }
function snowyPines() { return '<g fill="#f9fcff" opacity=".93"><path d="m104 162 38 122H66zM570 173l44 132h-88zM630 213l36 110h-72z"/></g>' }
function sunriseClouds() { return '<g fill="#fff" opacity=".55"><path d="M205 178c15-33 63-28 72 3 31-24 83 4 67 39H143c-2-27 33-47 62-42Z"/><path d="M473 147c13-26 52-24 63 1 27-18 70 5 56 34H422c-2-24 27-40 51-35Z"/></g>' }
function easyTrail() { return '<path d="M267 400c19-64 97-69 117-147 10-40 2-71 30-111l32 19c-25 44-15 77-25 117-22 88-95 95-99 122Z" fill="#e9d597" opacity=".9"/>' }
function walkingPair() { return '<g transform="translate(470 195)" stroke="#fff4d7" stroke-width="9" stroke-linecap="round"><circle cx="18" cy="10" r="11" fill="#d56654" stroke="none"/><path d="m18 27-10 47m8-28 29 18M8 73-2 112m13-37 31 30"/><circle cx="73" cy="24" r="10" fill="#355977" stroke="none"/><path d="m73 38 10 38m-7-24-24 18m31 7-5 32m3-33 24 26"/></g>' }
function backpack() { return '<g transform="translate(480 188)"><rect x="0" y="22" width="85" height="114" rx="27" fill="#d3684d"/><path d="M19 28c0-39 46-39 46 0" stroke="#f5e6b8" stroke-width="10"/><rect x="14" y="68" width="57" height="39" rx="10" fill="#efb75a"/></g>' }
function cookingPot() { return '<g transform="translate(455 190)"><ellipse cx="65" cy="101" rx="65" ry="24" fill="#323b42"/><path d="M8 54h114l-13 54H21z" fill="#596774"/><path d="M0 51h130" stroke="#efc760" stroke-width="10"/><path d="M47 40c-16-25 16-32 1-57m35 57c-16-25 16-32 1-57" stroke="#fff8e2" stroke-width="8" stroke-linecap="round"/></g>' }
function steamingMug() { return '<g transform="translate(478 205)"><path d="M0 25h94v76H0z" fill="#c76755"/><path d="M94 40h27c25 0 25 47 0 47H94" stroke="#c76755" stroke-width="14" fill="none"/><path d="M25 12C11-7 36-19 24-41m34 53C44-7 69-19 57-41" stroke="#fff6df" stroke-width="8" stroke-linecap="round"/></g>' }
function picnic() { return '<g transform="translate(438 227)"><path d="M0 46h186v54H0z" fill="#c47654"/><path d="M94 0 71 46h46z" fill="#f1dc84"/><circle cx="147" cy="34" r="18" fill="#d66151"/><circle cx="37" cy="35" r="17" fill="#e7b741"/></g>' }
function headlamp() { return '<g transform="translate(455 190)"><path d="M0 66c25-83 132-83 159 0" stroke="#304156" stroke-width="18" fill="none"/><rect x="56" y="41" width="50" height="44" rx="12" fill="#efc65f"/><circle cx="81" cy="62" r="14" fill="#fff6c8"/></g>' }
function pack() { return '<g transform="translate(475 180)"><rect x="0" y="28" width="100" height="137" rx="30" fill="#2f7480"/><path d="M22 30c0-48 56-48 56 0" stroke="#f7d47c" stroke-width="11" fill="none"/><rect x="16" y="88" width="68" height="46" rx="11" fill="#e49b50"/></g>' }
function rainJacket() { return '<g transform="translate(462 186)"><path d="m42 12 33 12 36 62-29 18-5 52H21l-5-52L-13 86 23 24z" fill="#f2d25e"/><path d="m26 41 23 17 22-17" stroke="#315b75" stroke-width="8" fill="none"/><g fill="#d9f4f3"><circle cx="11" cy="0" r="5"/><circle cx="93" cy="-14" r="5"/><circle cx="122" cy="25" r="5"/></g></g>' }
function localMeal() { return '<g transform="translate(455 220)"><ellipse cx="74" cy="54" rx="75" ry="38" fill="#dfae54"/><ellipse cx="74" cy="48" rx="62" ry="27" fill="#f4dc93"/><circle cx="50" cy="43" r="10" fill="#609154"/><circle cx="83" cy="56" r="11" fill="#ca7048"/><circle cx="102" cy="37" r="9" fill="#5c8d5c"/></g>' }
function museum() { return '<g transform="translate(462 183)" fill="#e9dfc1"><path d="m0 58 80-58 80 58z"/><path d="M11 60h138v86H11z"/><path d="M0 146h160v15H0z"/></g><g stroke="#79878a" stroke-width="11"><path d="M35 69v68m29-68v68m29-68v68m29-68v68"/></g>' }
function hotSpring() { return '<g transform="translate(440 230)"><path d="M0 45c43-28 159-28 204 0v55H0z" fill="#7ec7c0"/><path d="M22 50c25 16 46-15 71 0s48-16 74 0 38-13 37-5" stroke="#f5e8ba" stroke-width="8" fill="none"/><path d="M65 32C45-1 80-14 62-47m54 77C97-2 132-15 113-47" stroke="#fff8e5" stroke-width="9" stroke-linecap="round"/></g>' }
function cloudCafe() { return '<g transform="translate(465 172)"><path d="M11 74c-22-56 43-81 65-44 27-42 94-9 72 35 39 8 33 66-6 65H27c-36 0-42-43-16-56Z" fill="#fffaf0"/><path d="M40 95h70" stroke="#c97a55" stroke-width="9"/><path d="m55 95-17 72m57-72 19 72" stroke="#8c6248" stroke-width="10"/></g>' }
function echoRings() { return '<g transform="translate(490 191)" stroke="#f6e7ad" stroke-width="8" fill="none" opacity=".95"><circle cx="37" cy="57" r="18"/><circle cx="37" cy="57" r="43"/><circle cx="37" cy="57" r="72"/></g>' }
function singingStone() { return '<g transform="translate(488 184)"><path d="m45 0 45 42-10 100-78 0-8-73z" fill="#756280"/><path d="M20 17c-20-18-36 10-16 22m69-5c16-18 32 10 15 21" stroke="#ffd87f" stroke-width="7" fill="none"/><path d="M34 75c11 10 21 10 32 0" stroke="#e9d1a5" stroke-width="7" fill="none" stroke-linecap="round"/></g>' }

function illustrationFor(article: ArticleImageProps['article']) {
  return svgData(sceneById[article.id] ?? sceneByCategory[article.category])
}

function isPlaceholder(url: string) {
  return !url || url === '/images/article-placeholder.png'
}

/**
 * Shows a supplied article photograph when available, then falls back to a
 * local ID-specific SVG. The illustration keeps sample articles distinct
 * without adding network dependencies or treating a placeholder as a photo.
 */
export function ArticleImage({ article, className, onIllustrationChange }: ArticleImageProps) {
  const fallback = illustrationFor(article)
  const candidate = isPlaceholder(article.thumbnail) ? fallback : article.thumbnail
  const [failedSource, setFailedSource] = useState<string | null>(null)
  const source = failedSource === candidate ? fallback : candidate
  const usesIllustration = source === fallback

  useEffect(() => {
    onIllustrationChange?.(usesIllustration)
  }, [onIllustrationChange, usesIllustration])

  function handleError(event: SyntheticEvent<HTMLImageElement>) {
    if (source !== fallback) setFailedSource(candidate)
    event.currentTarget.onerror = null
  }

  return <img className={className} src={source} alt="" onError={handleError} style={{ objectFit: 'cover' }} />
}
