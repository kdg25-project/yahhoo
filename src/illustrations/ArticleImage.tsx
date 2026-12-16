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

type PeakArt = {
  id: string
  palette: [string, string, string, string, string, string]
  silhouette: 'cone' | 'ridge' | 'twin' | 'crag' | 'island' | 'table' | 'volcano'
  detail: 'sea' | 'lake' | 'snow' | 'cloud' | 'flowers' | 'autumn' | 'crater' | 'temple' | 'stars' | 'grass' | 'mist' | 'river' | 'rain'
}

type NoteArt = {
  id: string
  kind: 'meal' | 'gear' | 'after-hike' | 'rumor'
  seed: number
}

const peakScenes = makePeakScenes([
  peak('peak-5', 'cone', 'sea', '#8fc9df', '#f6e5b2', '#ffd97a', '#87a7ad', '#52767a', '#2e5c61'),
  peak('peak-14', 'volcano', 'crater', '#c2d9e2', '#f4dfb1', '#ffcf78', '#9a9f84', '#686d58', '#3e5140'),
  peak('peak-18', 'island', 'sea', '#b8d8ed', '#f6e4b7', '#ffe18a', '#8da6b3', '#55758a', '#315a6e'),
  peak('peak-44', 'volcano', 'cloud', '#bdcfe2', '#f6e6bd', '#ffdb8b', '#9a9fa0', '#677070', '#42555a'),
  peak('peak-105', 'cone', 'snow', '#c9dce8', '#f6e9c4', '#ffe08e', '#9aa7a2', '#607c6b', '#3d5e50'),
  peak('peak-146', 'ridge', 'flowers', '#c9d8bf', '#f5e4b7', '#ffdc84', '#9ba98b', '#697b57', '#455e43'),
  peak('peak-156', 'volcano', 'snow', '#c2dbea', '#edf1dd', '#fff0a1', '#9aaec0', '#638297', '#3d6278'),
  peak('peak-165', 'table', 'flowers', '#c8e1cb', '#f7e9be', '#ffe18a', '#94ae87', '#5e805b', '#3e6447'),
  peak('peak-174', 'cone', 'snow', '#b8d5ea', '#f8e5bd', '#ffdd8b', '#8aa2b0', '#526f7d', '#32535f'),
  peak('peak-196', 'ridge', 'autumn', '#e0c990', '#f5dfb4', '#ffda7c', '#a77d56', '#795842', '#573c34'),
  peak('peak-212', 'volcano', 'crater', '#d5d6c5', '#f4e5ba', '#ffdc86', '#9f9d85', '#6e725e', '#454e45'),
  peak('peak-227', 'table', 'mist', '#c6d5d0', '#eef0d7', '#ffe4a0', '#9baaa1', '#657d73', '#405e57'),
  peak('peak-228', 'cone', 'lake', '#b6d5dc', '#f1e6b9', '#ffdc89', '#87a4a5', '#4f7774', '#315b59'),
  peak('peak-232', 'ridge', 'snow', '#cfd9ed', '#f2e7c4', '#ffe5a1', '#a2a9bd', '#6b7491', '#465473'),
  peak('peak-265', 'volcano', 'crater', '#c5d4d3', '#f4e4b3', '#ffcf7d', '#9e9c83', '#68705d', '#445343'),
  peak('peak-273', 'cone', 'temple', '#bfcfd7', '#f2e0b8', '#ffdb88', '#8f9e94', '#5f7160', '#3c5445'),
  peak('peak-279', 'ridge', 'lake', '#b9d3df', '#f1e6b5', '#ffdb7d', '#8da4aa', '#54757a', '#355b62'),
  peak('peak-315', 'crag', 'snow', '#c1d4df', '#eff0d3', '#fff0a1', '#a0aeb5', '#6c7e85', '#465e65'),
  peak('peak-359', 'crag', 'river', '#cdd5bb', '#f5e4b4', '#ffda87', '#9b9c7d', '#687356', '#455b42'),
  peak('peak-363', 'ridge', 'stars', '#263b59', '#7184a5', '#f5e4a4', '#53657e', '#33455c', '#243550'),
  peak('peak-368', 'table', 'grass', '#d3d8b6', '#f3e2b1', '#ffda7a', '#98a078', '#667b50', '#465f3e'),
  peak('peak-379', 'crag', 'sea', '#bddeeb', '#f4e7bf', '#ffdd89', '#8ba5ad', '#547982', '#355e69'),
  peak('peak-387', 'ridge', 'cloud', '#b9d7d1', '#ecedcf', '#ffe29a', '#8fae9f', '#5a7d6c', '#3a604f'),
  peak('peak-404', 'ridge', 'mist', '#bbd7d1', '#e9edcd', '#ffe49b', '#86a79e', '#53796f', '#365e56'),
  peak('peak-407', 'volcano', 'sea', '#bcd4e5', '#f1dfb4', '#ffcf7d', '#8d9fac', '#566e77', '#384f5b'),
  peak('peak-419', 'ridge', 'sea', '#b5d6e4', '#f3e4b8', '#ffdd8b', '#8da8b0', '#547880', '#355d67'),
  peak('peak-432', 'cone', 'snow', '#c7d6e5', '#f4e1b6', '#ffda86', '#9ba8ad', '#657c80', '#415a60'),
  peak('peak-465', 'ridge', 'snow', '#c5d8eb', '#eff2d8', '#fff1a8', '#9fafbc', '#687f91', '#435e72'),
  peak('peak-502', 'crag', 'snow', '#c4d8ed', '#eff2dc', '#fff2aa', '#9eafbd', '#617e91', '#3f5e71'),
  peak('peak-533', 'crag', 'stars', '#233a58', '#7485a4', '#f6dda1', '#596a7d', '#34485c', '#24364e'),
  peak('peak-539', 'crag', 'river', '#b9d5d8', '#f1e7b8', '#ffe08c', '#8fa7a1', '#5b8075', '#3d6258'),
  peak('peak-546', 'volcano', 'cloud', '#bdcfdb', '#f3e3b9', '#ffdc88', '#96a5a6', '#61797a', '#405e5f'),
  peak('peak-592', 'crag', 'snow', '#c1d8ec', '#f0f2d8', '#fff2a8', '#9baebd', '#617f91', '#405d70'),
  peak('peak-650', 'table', 'flowers', '#d2d9ad', '#f5e0ad', '#ffda77', '#9ea270', '#708052', '#4b613e'),
  peak('peak-683', 'cone', 'snow', '#c2d8e8', '#f0e5ba', '#ffde91', '#91a8ac', '#5c7b75', '#3c5f57'),
  peak('peak-698', 'ridge', 'mist', '#c2d3c8', '#f1e7bd', '#ffe192', '#98a89b', '#627c6e', '#425f53'),
  peak('peak-707', 'table', 'flowers', '#d4dfb8', '#f6e5b4', '#ffdc82', '#9daa78', '#6d8054', '#49623e'),
  peak('peak-713', 'crag', 'cloud', '#c4d5d3', '#eef0d1', '#ffe29a', '#92a6a2', '#5c7974', '#405e59'),
  peak('peak-722', 'ridge', 'temple', '#c5d4cc', '#f0e0b7', '#ffdb88', '#99a993', '#607b66', '#405f4d'),
  peak('peak-732', 'twin', 'river', '#ccd6c6', '#f2e2b6', '#ffdb86', '#98a48c', '#647956', '#455f43'),
  peak('peak-753', 'table', 'rain', '#b8d3d7', '#dce7dc', '#e5d88e', '#8ca9a1', '#557c70', '#365f56'),
  peak('peak-769', 'ridge', 'cloud', '#c9d9cb', '#f1e4ba', '#ffe08a', '#98a890', '#617a62', '#415f48'),
  peak('peak-797', 'ridge', 'sea', '#b8d6e5', '#f4e4bb', '#ffdc88', '#91a6ae', '#5a7880', '#3b5e67'),
  peak('peak-830', 'twin', 'grass', '#d4d9b3', '#f6e4b5', '#ffdb80', '#9ba27a', '#6b7b52', '#49613f'),
  peak('peak-846', 'volcano', 'grass', '#ced8bd', '#f3e3b6', '#ffdb83', '#99a17a', '#647c53', '#435d40'),
  peak('peak-887', 'island', 'sea', '#b8d8e6', '#f3e4ba', '#ffe08c', '#8ca8ae', '#577c7d', '#3a6060'),
  peak('peak-866', 'ridge', 'river', '#c2d9d0', '#f0e8bd', '#ffe292', '#92a99b', '#5e806f', '#3f6352'),
  peak('peak-891', 'cone', 'sea', '#c7d8e0', '#f3e5ba', '#ffde8b', '#97a5a2', '#637a70', '#426055'),
  peak('peak-906', 'ridge', 'mist', '#c7d5ca', '#f0e5bc', '#ffe18e', '#96a296', '#637665', '#445d4f'),
  peak('peak-913', 'crag', 'river', '#bfd8d4', '#edf0d1', '#ffe49a', '#8ca59d', '#55776f', '#385e57'),
  peak('peak-929', 'crag', 'cloud', '#c7d9d6', '#f2e6bd', '#ffdc87', '#94a9a0', '#5e7c72', '#405d54'),
  peak('peak-953', 'table', 'temple', '#d1d7bd', '#f3e3b3', '#ffda7e', '#9da183', '#6e7659', '#4d5d43'),
  peak('peak-960', 'table', 'grass', '#d3dfb4', '#f6e5b9', '#ffe08c', '#9ca77a', '#6d8053', '#4b613e'),
  peak('peak-973', 'volcano', 'crater', '#cad5d2', '#ece5bb', '#ffdc87', '#969b83', '#65705a', '#465342'),
  peak('peak-990', 'volcano', 'mist', '#c4d4dc', '#efe2b8', '#ffda82', '#929fa2', '#5f7578', '#415b5e'),
  peak('peak-1020', 'volcano', 'stars', '#2d3e5c', '#7889a6', '#f3dda1', '#56677d', '#33475b', '#25364e'),
  peak('peak-1033', 'cone', 'sea', '#b9d9e4', '#f4e4b8', '#ffe18c', '#8fa9ae', '#577b7d', '#3b615f'),
  peak('peak-1057', 'island', 'sea', '#b6dce2', '#f1e5b9', '#ffe18b', '#8ca8a7', '#567e74', '#376259'),
])

const newPeakScenes = makeNewPeakScenes([
  'peak-8', 'peak-13', 'peak-36', 'peak-41', 'peak-89', 'peak-98', 'peak-110', 'peak-119', 'peak-120', 'peak-167',
  'peak-173', 'peak-189', 'peak-219', 'peak-260', 'peak-294', 'peak-295', 'peak-274', 'peak-335', 'peak-338', 'peak-340',
  'peak-345', 'peak-350', 'peak-351', 'peak-375', 'peak-401', 'peak-421', 'peak-440', 'peak-442', 'peak-450', 'peak-496',
  'peak-522', 'peak-542', 'peak-558', 'peak-652', 'peak-655', 'peak-721', 'peak-735', 'peak-736', 'peak-766', 'peak-785',
  'peak-798', 'peak-812', 'peak-817', 'peak-862', 'peak-928', 'peak-963', 'peak-964', 'peak-1004', 'peak-1054', 'peak-1055',
])

const noteScenes = makeNoteScenes([
  ...makeNotes('meal-note', 'meal', 12),
  ...makeNotes('gear-note', 'gear', 13),
  ...makeNotes('after-hike-note', 'after-hike', 12),
  ...makeNotes('rumor-note', 'rumor', 13),
])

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
  'meal-onigiri': scene('#dbecc7', '#fbefd1', '#ffe092', '#9cb883', '#647f5c', '#3f6248', onigiri()),
  'meal-sandwich': scene('#e8d5a9', '#fff0cf', '#ffdc91', '#b8a079', '#7a7157', '#4e5745', sandwich()),
  'meal-citrus': scene('#d9edcf', '#fff2bd', '#ffe082', '#9cc878', '#5d8c4e', '#3d6941', citrus()),
  'gear-notebook': scene('#d9e6df', '#fbefd0', '#ffdc82', '#9aaea3', '#647d71', '#405f55', notebook()),
  'gear-pouches': scene('#dce7ee', '#f9ebcf', '#ffdc81', '#a7aeb6', '#68747b', '#3e515b', pouches()),
  'gear-camera': scene('#b8d7e1', '#f8e6bf', '#ffda7e', '#7e9fac', '#547483', '#345362', camera()),
  'after-hike-postcard': scene('#f4d3ac', '#fff0d2', '#ffd27b', '#bf9878', '#886c57', '#5f4e43', postcard()),
  'after-hike-station': scene('#e0e5dd', '#f9e8bd', '#ffdc84', '#9ba7a1', '#66726d', '#44544f', stationStamp()),
  'after-hike-album': scene('#d5dde8', '#f7e8be', '#ffdc85', '#9ca9ba', '#64758a', '#40566d', album()),
  'rumor-moon': scene('#182d4e', '#7d8dad', '#f7e3a2', '#53627f', '#343f60', '#222d4c', moon()),
  'rumor-hat': scene('#b9ddeb', '#f5e8bd', '#ffe088', '#7d9faf', '#507686', '#335969', cloudHat()),
  'rumor-mailbox': scene('#cbdfea', '#f9e7ba', '#ffdc83', '#91adad', '#587d7c', '#3a605f', windMailbox()),
  'condition-fuji': scene('#b9d8e8', '#f8e9bd', '#ffe19a', '#98b0c0', '#70869b', '#476375', fuji()),
  'condition-kuju': scene('#cbe2d6', '#f8ebbd', '#ffe08a', '#94ae8d', '#617e5c', '#3e6247', kuju()),
  'condition-takao': scene('#bfe2d4', '#f7edc3', '#ffe18b', '#8eae90', '#5f825f', '#3d6348', takaoNature()),
  'season-asahidake': scene('#b9d9ed', '#f7f2d4', '#fff0aa', '#9db9c9', '#7192a9', '#4b6f84', asahidake()),
  'season-iwate': scene('#d3d7b7', '#f2dfae', '#ffd67e', '#9a9c76', '#686e53', '#48523e', iwate()),
  'season-chokai': scene('#acd2df', '#f5e8ba', '#ffde82', '#83a7a9', '#527d7f', '#345c60', chokai()),
  'beginner-daisen': scene('#cee0bf', '#f8e8bb', '#ffda80', '#a0ad7c', '#6b7c55', '#465c40', daisen()),
  'beginner-yakushima': scene('#a8d4cf', '#dff0cc', '#ffdf87', '#6ca096', '#477a70', '#285b55', yakushima()),
  'beginner-tsukuba': scene('#d5d4e5', '#f7e6bd', '#ffdc8a', '#9898b1', '#67677f', '#45465f', tsukubaPeaks()),
  ...peakScenes,
  ...newPeakScenes,
  ...noteScenes,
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
function onigiri() { return '<g transform="translate(318 190)"><path d="M72 0c34 34 72 105 72 142H0C0 102 38 34 72 0Z" fill="#fff8df"/><path d="M29 98h86v44H29z" fill="#3f6b4b"/><circle cx="72" cy="69" r="11" fill="#e3b256"/></g>' }
function sandwich() { return '<g transform="translate(315 204)"><path d="m0 32 75-30 75 30-22 105H22z" fill="#e9bb72"/><path d="m8 49 134 0-15 28H23z" fill="#79a664"/><path d="m18 78 114 0-12 25H30z" fill="#d35e4d"/><path d="m0 32 75 31 75-31" stroke="#fff0c4" stroke-width="7" fill="none"/></g>' }
function citrus() { return '<g transform="translate(310 210)"><circle cx="47" cy="57" r="49" fill="#f2a83e"/><circle cx="111" cy="78" r="39" fill="#ffc04a"/><path d="M46 10c-6-36 25-50 45-46-2 28-21 44-45 46Z" fill="#51864b"/><path d="M111 43c7-28 33-31 48-17-15 20-30 23-48 17Z" fill="#669457"/><path d="M14 58c17-16 37-16 54 0M82 80c14-12 31-12 45 0" stroke="#fff3bd" stroke-width="6" fill="none"/></g>' }
function notebook() { return '<g transform="translate(317 178) rotate(-7 72 85)"><rect x="10" y="12" width="126" height="164" rx="8" fill="#f8e6b0"/><path d="M35 12v164" stroke="#cf7153" stroke-width="8"/><path d="M49 52h64m-64 28h64m-64 28h64m-64 28h44" stroke="#8ba19a" stroke-width="5"/><path d="M18 34h20m-20 32h20m-20 32h20m-20 32h20" stroke="#425f5a" stroke-width="5"/></g>' }
function pouches() { return '<g transform="translate(300 200)"><rect x="0" y="53" width="73" height="83" rx="14" fill="#d46554"/><rect x="54" y="19" width="83" height="104" rx="16" fill="#e4bb58"/><rect x="118" y="61" width="62" height="75" rx="13" fill="#528c8a"/><path d="M8 67h57m0-34h62m4 42h37" stroke="#f8ebc6" stroke-width="6"/></g>' }
function camera() { return '<g transform="translate(306 205)"><rect x="0" y="32" width="168" height="108" rx="19" fill="#364c59"/><path d="m37 32 17-27h56l18 27" fill="#4c6874"/><circle cx="84" cy="85" r="35" fill="#d8c578"/><circle cx="84" cy="85" r="22" fill="#517e91"/><circle cx="140" cy="56" r="8" fill="#f0c95b"/></g>' }
function postcard() { return '<g transform="translate(305 183) rotate(-9 92 84)"><rect x="0" y="9" width="175" height="141" rx="5" fill="#fff4d9"/><path d="M95 19v121M110 53h48m-48 31h48" stroke="#be8067" stroke-width="5"/><path d="m15 113 33-45 24 26 28-41 30 60Z" fill="#80a394"/><circle cx="41" cy="46" r="14" fill="#f1bd62"/><path d="m21 131 52-55 39 55" stroke="#557c74" stroke-width="6" fill="none"/></g>' }
function stationStamp() { return '<g transform="translate(314 184)"><path d="M25 38h102v115H25z" fill="#d76652"/><path d="M40 17h72v37H40z" fill="#f1c35e"/><path d="M3 154h146" stroke="#694a3a" stroke-width="13"/><circle cx="76" cy="93" r="27" fill="#f7e8b6"/><path d="m63 93 10 10 18-22" stroke="#658265" stroke-width="8" fill="none"/></g>' }
function album() { return '<g transform="translate(297 191)"><rect x="0" y="2" width="178" height="145" rx="8" fill="#e6d0a6"/><rect x="17" y="21" width="65" height="49" fill="#6da0a0"/><rect x="95" y="18" width="65" height="49" fill="#d98368"/><rect x="57" y="80" width="65" height="49" fill="#7b8eb1"/><path d="m22 62 22-27 25 27m57-2 20-26 20 26M63 121l20-28 29 28" stroke="#fff0c8" stroke-width="5" fill="none"/></g>' }
function moon() { return '<g transform="translate(312 157)"><path d="M78 0c-49 15-69 76-36 115 30 35 89 31 113-10-59 17-100-44-77-105Z" fill="#f6dfa1"/><path d="M0 168c29-62 72-76 110-32 23-42 71-28 97 32" stroke="#8093ae" stroke-width="13" fill="none"/><g fill="#b6c6d3"><circle cx="26" cy="23" r="4"/><circle cx="156" cy="48" r="3"/><circle cx="128" cy="13" r="5"/></g></g>' }
function cloudHat() { return '<g transform="translate(300 180)"><path d="M25 101c-43-14-29-64 3-62 14-42 74-38 84 1 42-15 72 31 45 62Z" fill="#fff9e9"/><path d="M23 102c24 11 109 12 136 0" stroke="#d76454" stroke-width="14"/><path d="M59 31c7-38 50-49 71-20" stroke="#f3d574" stroke-width="12" fill="none" stroke-linecap="round"/></g>' }
function windMailbox() { return '<g transform="translate(310 181)"><path d="M54 86v93" stroke="#784f3e" stroke-width="13"/><path d="M0 85V38C0 11 25 0 52 0h43c26 0 49 21 49 49v36Z" fill="#d35f50"/><path d="M0 85h144" stroke="#f5d489" stroke-width="7"/><path d="M20 41h31" stroke="#f8e4bd" stroke-width="7"/><path d="M-15 116c43 18 76-15 109 1 30 15 53-9 87-1" stroke="#e6cf83" stroke-width="7" fill="none"/></g>' }
function fuji() { return '<g transform="translate(250 130) scale(1.18)"><path d="m-6 153 121-159 148 159Z" fill="#4e7187"/><path d="m115-6 43 56-27-11-18 19-27-10Z" fill="#f9fbeb"/><path d="M-42 153h344" stroke="#e8d9a0" stroke-width="9"/></g>' }
function kuju() { return '<g transform="translate(265 174) scale(1.15)"><path d="m-35 135 62-51 42 19 55-74 51 71 50-37 75 72Z" fill="#56794c"/><path d="m124 29 31 43-30-15-23 18-17-12Z" fill="#f4e3ad"/><path d="M-50 135h360" stroke="#d8c881" stroke-width="8"/></g>' }
function takaoNature() { return '<g transform="translate(315 165) scale(1.14)"><path d="M68 0v170" stroke="#6c5039" stroke-width="18"/><path d="M66 49C8 29 6 90 48 95 1 103 26 157 65 124 95 163 135 120 92 96c44-2 31-62-22-47Z" fill="#5f9255"/><g fill="#f2c75a"><circle cx="24" cy="78" r="7"/><circle cx="94" cy="65" r="7"/><circle cx="61" cy="119" r="7"/></g></g>' }
function asahidake() { return '<g transform="translate(254 142) scale(1.17)"><path d="m-6 156 120-170 144 170Z" fill="#668aa0"/><path d="m114-14 57 80-45-28-29 31-33-21Z" fill="#fbfbeb"/><path d="M-24 156h318" stroke="#d5e6e6" stroke-width="10"/></g>' }
function iwate() { return '<g transform="translate(254 151) scale(1.16)"><path d="m-19 147 74-89 45 24 41-91 59 81 65 75Z" fill="#64744e"/><path d="M141-9 167 31l-25-13-17 19-14-11Z" fill="#f0d498"/><path d="M-21 147h315" stroke="#bd9d58" stroke-width="8"/></g>' }
function chokai() { return '<g transform="translate(253 146) scale(1.18)"><path d="m-2 151 111-153 154 153Z" fill="#4c7980"/><path d="m109-2 48 68-39-19-18 18-27-11Z" fill="#eef5e9"/><path d="M-20 151h323" stroke="#d5cf8a" stroke-width="8"/></g>' }
function daisen() { return '<g transform="translate(255 153) scale(1.16)"><path d="m-20 145 81-85 43 15 43-88 67 79 63 79Z" fill="#657951"/><path d="m147-13 37 50-32-16-18 21-22-16Z" fill="#efe4c5"/><path d="M-32 145h326" stroke="#c6b56d" stroke-width="8"/></g>' }
function yakushima() { return '<g transform="translate(253 143) scale(1.18)"><path d="m-4 153 111-166 154 166Z" fill="#326e69"/><path d="m108-13 46 68-35-21-17 20-26-12Z" fill="#cbe4c9"/><path d="M-20 153h321" stroke="#d6cf81" stroke-width="8"/><path d="M6 121c49-25 79-13 115 1 40 16 86 5 139-21" stroke="#8ec3a3" stroke-width="9" fill="none"/></g>' }
function tsukubaPeaks() { return '<g transform="translate(248 177) scale(1.16)"><path d="m-10 134 79-75 56 31 70-84 94 128Z" fill="#616983"/><path d="m46 134 23-75 56 31 70-84 38 128" fill="#747b94"/><path d="M-20 134h320" stroke="#d0c17a" stroke-width="8"/></g>' }

function peak(
  id: string,
  silhouette: PeakArt['silhouette'],
  detail: PeakArt['detail'],
  skyStart: string,
  skyEnd: string,
  sun: string,
  far: string,
  near: string,
  forest: string,
): PeakArt {
  return { id, silhouette, detail, palette: [skyStart, skyEnd, sun, far, near, forest] }
}

function makePeakScenes(artworks: readonly PeakArt[]) {
  return Object.fromEntries(
    artworks.map(({ id, palette: [skyStart, skyEnd, sun, far, near, forest], silhouette, detail }) => [
      id,
      scene(skyStart, skyEnd, sun, far, near, forest, peakArtwork(silhouette, detail)),
    ]),
  ) as Record<string, Scene>
}

function makeNewPeakScenes(ids: readonly string[]) {
  const palettes: [string, string, string, string, string, string][] = [
    ['#b9dbe6', '#f4e3b8', '#ffe08c', '#8ea8ad', '#53777a', '#365d61'],
    ['#cbd9c7', '#f2e5b8', '#ffdc83', '#9caa89', '#687d58', '#455f43'],
    ['#bdd8eb', '#edf0d5', '#fff0a4', '#9aaebe', '#607d90', '#3e6074'],
    ['#d9d1b5', '#f5dfb2', '#ffda7d', '#a48e69', '#745e47', '#523f34'],
    ['#c1dfd4', '#f4ebbf', '#ffe294', '#8fae9b', '#5e806d', '#3d6252'],
    ['#283d5b', '#7486a6', '#f5dfa0', '#53657d', '#34485c', '#243650'],
    ['#c3d5dd', '#eef0d1', '#ffe59a', '#96a6a2', '#607b70', '#405f56'],
    ['#b7d9df', '#f1e3b4', '#ffdc83', '#8da7a4', '#547e74', '#386256'],
    ['#d1d9b6', '#f5e4b5', '#ffdc80', '#9da479', '#6e7e52', '#4a613e'],
    ['#c8d5e4', '#f1e6bc', '#ffe08b', '#96a7ad', '#607981', '#405e68'],
  ]
  const silhouettes: PeakArt['silhouette'][] = ['cone', 'ridge', 'twin', 'crag', 'island', 'table', 'volcano']
  const details: PeakArt['detail'][] = ['sea', 'lake', 'snow', 'cloud', 'flowers', 'autumn', 'crater', 'temple', 'stars', 'grass', 'mist', 'river', 'rain']

  return Object.fromEntries(
    ids.map((id, index) => {
      const [skyStart, skyEnd, sun, far, near, forest] = palettes[(index * 3) % palettes.length]
      return [
        id,
        scene(
          skyStart,
          skyEnd,
          sun,
          far,
          near,
          forest,
          peakArtwork(silhouettes[index % silhouettes.length], details[(index * 5) % details.length]) + `<g data-article-id="${id}"/>`,
        ),
      ]
    }),
  ) as Record<string, Scene>
}

function makeNotes(prefix: string, kind: NoteArt['kind'], count: number): NoteArt[] {
  return Array.from({ length: count }, (_, seed) => ({
    id: `${prefix}-${String(seed + 1).padStart(2, '0')}`,
    kind,
    seed,
  }))
}

function makeNoteScenes(notes: readonly NoteArt[]) {
  return Object.fromEntries(
    notes.map((note) => {
      const [skyStart, skyEnd, sun, far, near, forest] = notePalette(note.kind, note.seed)
      return [note.id, scene(skyStart, skyEnd, sun, far, near, forest, noteArtwork(note))]
    }),
  ) as Record<string, Scene>
}

function notePalette(kind: NoteArt['kind'], seed: number): [string, string, string, string, string, string] {
  const palettes: Record<NoteArt['kind'], [string, string, string, string, string, string][]> = {
    meal: [
      ['#d6ebc5', '#fbefd1', '#ffe092', '#9db884', '#66805c', '#40634a'],
      ['#f1d6ae', '#fff0d2', '#ffd887', '#c49a73', '#886b54', '#5a4a3f'],
      ['#d7e9d0', '#fff1c3', '#ffe181', '#99bd79', '#618950', '#3c6841'],
    ],
    gear: [
      ['#d7e6e1', '#fbefd0', '#ffdc85', '#9bafa5', '#667e74', '#415f57'],
      ['#c8dfeb', '#f8e6bf', '#ffda80', '#83a6b0', '#557887', '#365866'],
      ['#e0d8c6', '#f8e7bf', '#ffdc86', '#ac9d82', '#76664f', '#514737'],
    ],
    'after-hike': [
      ['#f0d4ae', '#fff0d3', '#ffd37f', '#bd987a', '#866b57', '#5d4b41'],
      ['#d8e2df', '#f9e8bd', '#ffdc87', '#9ba7a1', '#66736c', '#44544f'],
      ['#d9ddea', '#f7e8c0', '#ffdc86', '#9ba8bb', '#66758b', '#40566c'],
    ],
    rumor: [
      ['#30425f', '#8290ad', '#f3dfa0', '#596b80', '#3c4d63', '#26384f'],
      ['#b9dce7', '#f6e8bd', '#ffe08b', '#88a5af', '#547782', '#365965'],
      ['#d9d1e4', '#f3e4bf', '#ffdc8a', '#a493b1', '#705f80', '#4a3d60'],
    ],
  }
  return palettes[kind][seed % palettes[kind].length]
}

function noteArtwork({ id, kind, seed }: NoteArt) {
  const motifs = {
    meal: mealMotif(seed),
    gear: gearMotif(seed),
    'after-hike': afterHikeMotif(seed),
    rumor: rumorMotif(seed),
  }
  const tilt = ((seed % 5) - 2) * 2
  return `<g data-article-id="${id}" transform="translate(360 220) rotate(${tilt})">${motifs[kind]}</g>`
}

function mealMotif(seed: number) {
  return [
    '<path d="M-64 32c0-25 29-74 64-104 35 30 64 79 64 104Z" fill="#fff7db"/><path d="M-39 5h78v42h-78z" fill="#416b4a"/><circle cy="-13" r="10" fill="#d95d53"/>',
    '<path d="M-39-68c60-22 88 70 37 114-43 8-71-76-37-114Z" fill="#d88a45"/><path d="M-8-48c23 11 38 31 43 56M-29-24c24 7 42 29 47 53" stroke="#f3c66a" stroke-width="7" fill="none"/>',
    '<path d="M-67 17c21-79 112-79 134 0-22 77-112 77-134 0Z" fill="#f2cfad"/><circle cx="-28" cy="17" r="23" fill="#fff1cf"/><circle cx="28" cy="17" r="23" fill="#fff1cf"/><path d="M-51 17h102" stroke="#cc6a56" stroke-width="9"/>',
    '<path d="M-67 17c0-47 32-77 67-77s67 30 67 77-32 61-67 61-67-14-67-61Z" fill="#b67c4e"/><g fill="#efd293"><circle cx="-28" cy="-7" r="10"/><circle cx="10" cy="-27" r="9"/><circle cx="32" cy="21" r="11"/></g>',
    '<path d="M-70 45V-8l35-41 35 35 35-35 35 41v53Z" fill="#e7ba61"/><path d="M-59 35h118" stroke="#fff0c3" stroke-width="7"/><path d="m-21 0 21 18L21 0" stroke="#a86c48" stroke-width="6" fill="none"/>',
    '<path d="M-41-52h72v104h-72Z" fill="#e6c670"/><path d="M-53-52h96" stroke="#f9e9b8" stroke-width="11"/><path d="M-9-80c-19-24 8-38-7-59m30 58c-18-26 11-37-5-59" stroke="#fff9df" stroke-width="8" fill="none"/><circle cx="63" cy="23" r="27" fill="#f3d75f"/><path d="M48 23h30m-15-15v30" stroke="#fff3ba" stroke-width="5"/>',
    '<rect x="-72" y="-43" width="144" height="95" rx="14" fill="#b95f4d"/><path d="M-1-43v95M-72 5h144" stroke="#f7e7b7" stroke-width="7"/><ellipse cx="-38" cy="-19" rx="18" ry="11" fill="#f0be67"/><ellipse cx="37" cy="29" rx="19" ry="11" fill="#f0be67"/>',
    '<ellipse cy="27" rx="70" ry="37" fill="#f1e6bc"/><path d="M-48 27h96" stroke="#3d6549" stroke-width="18"/><path d="M-17-43c13 20 13 44 0 64M17-43C4-23 4 1 17 21" stroke="#e3ba66" stroke-width="11" fill="none"/>',
    '<rect x="-75" y="-42" width="150" height="100" rx="11" fill="#725e4b"/><path d="M-75-5h150M-25-42v100M25-42v100" stroke="#f1d673" stroke-width="8"/><circle cx="-49" cy="-22" r="13" fill="#e9b95f"/><circle cx="1" cy="16" r="15" fill="#d0694f"/><circle cx="50" cy="-19" r="13" fill="#eac75c"/>',
    '<path d="M-54 0c0-45 108-45 108 0v54H-54Z" fill="#855a50"/><path d="M-68 54h136" stroke="#e6d0a1" stroke-width="13"/><path d="M-24-2c-20-30 5-44-10-66m34 65c-18-31 10-44-6-68m34 69c-17-31 11-43-5-67" stroke="#fff5d9" stroke-width="9" fill="none"/>',
    '<path d="M-75-6c28-54 122-54 150 0L47 51H-47Z" fill="#d69b59"/><path d="M-52-7h104" stroke="#fff0c8" stroke-width="10"/><rect x="-21" y="7" width="42" height="24" rx="8" fill="#74483b"/>',
    '<path d="M-70 39c-14-97 154-97 140 0-13 58-127 58-140 0Z" fill="#ebdfad"/><g fill="#dea852"><circle cx="-35" cy="7" r="13"/><circle cx="1" cy="-17" r="11"/><circle cx="33" cy="18" r="12"/></g><g fill="#6d9856"><circle cx="-9" cy="28" r="10"/><circle cx="41" cy="-16" r="9"/></g>',
  ][seed]
}

function gearMotif(seed: number) {
  return [
    '<path d="M-67-54h134v108H-67Z" fill="#e7b864"/><path d="M-52-38 0 11 52-38M-52 38 0-11 52 38" stroke="#fff0c6" stroke-width="8" fill="none"/>',
    '<path d="M-73 20c18-83 128-83 146 0" stroke="#455c62" stroke-width="17" fill="none"/><circle cx="-36" cy="20" r="30" fill="#e2ba59"/><circle cx="36" cy="20" r="30" fill="#e2ba59"/><path d="M0 20h15" stroke="#455c62" stroke-width="12"/>',
    '<path d="M-42-63h84V63h-84Z" fill="#f6e7b9"/><path d="M-20-18 34 12-11 36" stroke="#677c6b" stroke-width="7" fill="none"/><path d="m-69 65 67-101" stroke="#cf7651" stroke-width="13" stroke-linecap="round"/>',
    '<path d="M-52-34h104v85H-52Z" fill="#d87953"/><path d="M-71-25c0-57 45-69 62-20" stroke="#d87953" stroke-width="16" fill="none"/><path d="M-35 13h70" stroke="#f7d486" stroke-width="8"/>',
    '<rect x="-63" y="-61" width="126" height="122" rx="10" fill="#d9edf0" opacity=".9"/><path d="M-39-28h78M-39 0h78M-39 28h56" stroke="#668288" stroke-width="7"/><circle cx="42" cy="-42" r="12" fill="#fff6cb"/>',
    '<path d="M-72 40c21-104 123-104 144 0" fill="#648a86"/><path d="M-47 22c31-45 64-45 94 0" stroke="#f4d66e" stroke-width="10" fill="none"/><g fill="#d76052"><circle cx="-51" cy="47" r="9"/><circle cx="0" cy="55" r="9"/><circle cx="51" cy="47" r="9"/></g>',
    '<path d="M-69-53 0-77 69-53 31-16 69 54 0 77-69 54-31-16Z" fill="#e8d797"/><path d="M-69-53 0-16 69-53M-31-16 0 77 31-16" stroke="#728677" stroke-width="7" fill="none"/>',
    '<circle r="63" fill="#5e8f8a"/><circle r="42" fill="#f6e9bd"/><path d="M-52 39 53-40" stroke="#f2d260" stroke-width="10"/><path d="M-4 2c23-31 47-14 23 12C-6 26-18 12-4 2Z" fill="#cf7055"/>',
    '<rect x="-70" y="-44" width="140" height="88" rx="17" fill="#c9825c"/><path d="M-58-28h116M-58 28h116" stroke="#f3d98b" stroke-width="8"/><path d="M-30-44v88M0-44v88M30-44v88" stroke="#9d624f" stroke-width="5"/>',
    '<path d="M-68 39c17-92 119-92 136 0" fill="#799a72"/><path d="M-48 31c19-44 77-44 96 0" stroke="#f0cb68" stroke-width="11" fill="none"/><path d="m-18-8 17 17 23-31" stroke="#4a5e55" stroke-width="9" fill="none"/>',
    '<circle r="58" fill="#d66352"/><circle r="39" fill="#f7e9bd"/><path d="M0-30v30l20 14" stroke="#59756b" stroke-width="7" fill="none"/><path d="M-75 58h150" stroke="#7d5844" stroke-width="10"/>',
    '<rect x="-75" y="-47" width="67" height="94" rx="9" fill="#e3b45c"/><rect x="8" y="-47" width="67" height="94" rx="9" fill="#5e9290"/><path d="m-63 22 21-29 22 29m40-1 20-29 23 29" stroke="#f9ebbf" stroke-width="6" fill="none"/>',
    '<path d="M-18-74c-32 48-28 121 9 148 37-27 41-100 9-148Z" fill="#a26d47"/><path d="M-2-55v104" stroke="#f2d086" stroke-width="7"/><path d="M-2-45c-33 17-38 43-35 66m35-30c33 17 38 43 35 66" stroke="#ddbe76" stroke-width="7" fill="none"/>',
  ][seed]
}

function afterHikeMotif(seed: number) {
  return [
    '<path d="M-75-44h150v88H-75Z" fill="#f3e3ad"/><path d="M-21-44v88M-75-1h150" stroke="#c56c52" stroke-width="7"/><circle cx="42" cy="-22" r="12" fill="#76a190"/>',
    '<path d="M-81 43c36-89 126-89 162 0" stroke="#717d77" stroke-width="17" fill="none"/><path d="M-79 43h158" stroke="#d1a56b" stroke-width="9"/><path d="m-42 16 25-32 21 24 31-41 29 49" stroke="#6c8b7a" stroke-width="8" fill="none"/>',
    '<path d="M-68 34c0-75 136-75 136 0v32H-68Z" fill="#d89a56"/><path d="M-52 18h104" stroke="#f8e8bb" stroke-width="9"/><path d="M0-56v21" stroke="#668252" stroke-width="10"/>',
    '<path d="M-68 48h136V-4c-27-54-109-54-136 0Z" fill="#7fb8b0"/><path d="M-44-29c-17-28 8-40-7-61m42 55c-17-28 8-40-7-61m42 55c-17-28 8-40-7-61" stroke="#fff8e1" stroke-width="8" fill="none"/>',
    '<path d="M-61-64h122V64H-61Z" fill="#d59b62"/><path d="M-43-48h86v96h-86Z" fill="#f4e8c1"/><path d="M-23-21h52M-23 4h52M-23 29h34" stroke="#c87855" stroke-width="6"/>',
    '<circle r="61" fill="#5d8190"/><path d="M-31-21c-36 17-36 48 0 64m24-85c42 23 42 82 0 106" stroke="#f4d67d" stroke-width="8" fill="none"/>',
    '<path d="M-78-48h156v96H-78Z" fill="#e6d790"/><path d="M-52-20 0 4l51-40M-52 26 0 4l51 40" stroke="#6f8579" stroke-width="7" fill="none"/><circle cx="-52" cy="-20" r="10" fill="#d96350"/>',
    '<path d="M-66-61h132V61H-66Z" fill="#d3b07a"/><path d="M-49-42h98v84H-49Z" fill="#f4e6b8"/><path d="M-33-19h66M-33 7h66M-33 33h42" stroke="#718273" stroke-width="6"/>',
    '<path d="M-74 37c30-25 55-25 75 3 19-28 46-28 73-3" stroke="#74564a" stroke-width="20" fill="none"/><path d="M-62 39h124" stroke="#e2c172" stroke-width="7"/><path d="M-22-33 2 16 27-33" stroke="#f5e4bb" stroke-width="9" fill="none"/>',
    '<path d="M-67 37c-11-78 145-78 134 0-10 57-124 57-134 0Z" fill="#e4d39b"/><g fill="#d86f4f"><circle cx="-35" cy="1" r="15"/><circle cx="5" cy="-21" r="14"/></g><circle cx="35" cy="17" r="16" fill="#e8ad4e"/>',
    '<path d="M-59-61h118V61H-59Z" fill="#f4e6bd"/><path d="M-39-28h78M-39 0h78M-39 28h48" stroke="#769083" stroke-width="6"/><path d="m-75 53 66-91" stroke="#d06d54" stroke-width="12"/>',
    '<path d="M-75-51 0-73 75-51 39 8 75 51 0 73-75 51-39 8Z" fill="#e4d38f"/><path d="M-75-51 0 8 75-51M-39 8 0 73 39 8" stroke="#6e8478" stroke-width="7" fill="none"/>',
  ][seed]
}

function rumorMotif(seed: number) {
  return [
    '<path d="M-72 23c-17-40 31-65 57-31 25-39 82-3 57 35 36 8 29 55-4 55H-42c-29 0-34-42-11-59Z" fill="#eef7ed"/><path d="M-53 88h106" stroke="#cf7858" stroke-width="11"/>',
    '<path d="M-59 26c-18-64 100-64 82 0 45-3 45 57 0 54-21 38-94 32-91-11" fill="#d6c5e4"/><path d="M-73 6c-44 9-44 64 0 73m14-96c-64 16-64 95 0 112" stroke="#f1d789" stroke-width="7" fill="none"/>',
    '<circle r="61" fill="#d56b54"/><circle r="43" fill="#f8e7bb"/><path d="M0-33v34l24 17" stroke="#536d6d" stroke-width="8" fill="none"/><path d="M-74 61h148" stroke="#7b5947" stroke-width="9"/>',
    '<path d="M-58 55V-18h116V55" fill="#684e58"/><path d="M-73 55h146" stroke="#e6d098" stroke-width="12"/><path d="M-42-18c0-43 24-43 24 0 0-43 24-43 24 0 0-43 24-43 24 0" stroke="#f1e3b2" stroke-width="7" fill="none"/>',
    '<path d="M-66 44c23-80 51-80 71-22 21-58 49-58 71 22" fill="#835c4d"/><path d="M-70 44h140" stroke="#e3c06d" stroke-width="9"/><path d="M-51 7c19-15 39-15 57 0m10 0c18-15 37-15 54 0" stroke="#f5e2ad" stroke-width="7" fill="none"/>',
    '<path d="M-4-76c-24 43-24 88 0 148" stroke="#d6d8e8" stroke-width="9"/><path d="M3-56c32 1 48 26 47 48M-2-10c-33 0-47 25-45 47" stroke="#f1d47d" stroke-width="7" fill="none"/><path d="M-74 61h148" stroke="#69847c" stroke-width="8"/>',
    '<path d="M-64-64h128V64H-64Z" fill="#705b78"/><path d="M-46-40h92v80h-92Z" fill="#d4c4df"/><path d="m-37 20 32-36 22 23 22-37" stroke="#4d6271" stroke-width="7" fill="none"/>',
    '<path d="M-71 32h142V-7C54-55-54-55-71-7Z" fill="#d17659"/><path d="M-71 32h142" stroke="#f4d783" stroke-width="8"/><circle cx="-29" cy="-3" r="13" fill="#8eb1bd"/><circle cx="7" cy="-16" r="13" fill="#b38ac0"/><circle cx="40" cy="4" r="13" fill="#eab85c"/>',
    '<path d="M-69 23V-30c0-24 22-42 49-42h40c27 0 49 18 49 42v53Z" fill="#79988e"/><path d="M-69 23h138" stroke="#f2d17b" stroke-width="8"/><g fill="#d79b55"><circle cx="-38" cy="-13" r="8"/><circle cx="-12" cy="-31" r="8"/><circle cx="18" cy="-13" r="8"/></g>',
    '<path d="M-72 47c12-99 132-99 144 0-20 53-124 53-144 0Z" fill="#668a91"/><g fill="#f6e2a0"><path d="m-34-41 7 17 18 1-14 11 5 18-15-10-15 10 5-18-14-11 18-1zM31-3l6 14 16 1-12 10 4 15-14-8-13 8 4-15-12-10 16-1z"/></g>',
    '<circle cx="-25" cy="-7" r="42" fill="#f7fbeb"/><circle cx="33" cy="17" r="30" fill="#fff5d7"/><path d="M-61 52h122" stroke="#81a96f" stroke-width="12"/><path d="M-25-7 4 17m29 0 18 14" stroke="#da8b55" stroke-width="7"/>',
    '<path d="M-58 25c-22-69 86-69 64 0 38-14 61 38 25 58-29 14-92 4-89-34" fill="#a9c3dc"/><path d="m-47-47-10 23m38-40-8 26m39-7-10 24m39-7-10 24" stroke="#e5d98d" stroke-width="7" stroke-linecap="round"/>',
    '<path d="M-75 22h150v46H-75Z" fill="#d17a56"/><path d="M0 68V-50" stroke="#7a5948" stroke-width="11"/><path d="M-61 0h50M11-26h50" stroke="#f3d783" stroke-width="9"/><path d="m-55 42 31-20m79 20-31-20" stroke="#efe5b9" stroke-width="7"/>',
  ][seed]
}

function peakArtwork(silhouette: PeakArt['silhouette'], detail: PeakArt['detail']) {
  const summit = {
    cone: '<path d="m244 318 116-183 133 183Z" fill="#527276"/><path d="m360 135 45 72-38-25-19 23-29-17Z" fill="#f7f1cb"/>',
    ridge: '<path d="m218 318 68-92 51 31 71-139 86 106 67 94Z" fill="#53745e"/><path d="m408 118 40 62-35-28-18 22-22-16Z" fill="#f4ecc4"/>',
    twin: '<path d="m210 318 99-114 70 55 84-139 110 198Z" fill="#5f7464"/><path d="m307 204 35 39-32-16-25 21-18-16Zm156-84 41 69-39-26-22 28-25-21Z" fill="#f5e6b7"/>',
    crag: '<path d="m220 318 89-167 54 87 78-143 115 223Z" fill="#5a6970"/><path d="M441 95l34 85-39-37-24 31-24-22Z" fill="#eee9c7"/>',
    island: '<path d="m198 318 126-131 65 57 89-99 118 173Z" fill="#4b7772"/><path d="M190 318h395" stroke="#d4cc8d" stroke-width="9"/>',
    table: '<path d="m214 318 71-128h145l72 128Z" fill="#64785a"/><path d="M285 190h145" stroke="#e8dcad" stroke-width="10"/>',
    volcano: '<path d="m214 318 151-185 160 185Z" fill="#667064"/><path d="m330 175 35-42 36 42-24 17h-23Z" fill="#3d4540"/><path d="m351 139 14-19 16 19" stroke="#f1e5b2" stroke-width="8" fill="none"/>',
  }[silhouette]
  const ornament = {
    sea: '<path d="M188 328c48-19 84 16 128-1s83 18 129-3 85 16 135-2v78H188Z" fill="#71b7c0" opacity=".78"/><path d="M215 350c36-12 54 12 88 0m35 9c32-13 55 11 94-2m25-8c31-13 55 9 86-2" stroke="#d9f3ee" stroke-width="6" fill="none"/>',
    lake: '<path d="M244 337c62-32 142-31 205 0-54 29-151 29-205 0Z" fill="#70b8bd"/><path d="M276 337c45-12 92-12 140 0" stroke="#d9f1dc" stroke-width="6" fill="none"/>',
    snow: '<path d="M244 285c48-25 80-19 121-4 42-15 85-20 131 4l-20 33H264Z" fill="#f5fbf2" opacity=".82"/><g fill="#fff"><circle cx="255" cy="150" r="4"/><circle cx="301" cy="112" r="3"/><circle cx="503" cy="167" r="4"/></g>',
    cloud: '<path d="M232 168c19-32 70-27 79 4 35-25 90 3 74 43H190c-6-31 23-53 42-47Zm226 58c18-27 60-21 68 5 30-19 73 5 61 36H424c-5-27 18-46 34-41Z" fill="#fff7e3" opacity=".7"/>',
    flowers: '<g fill="#e5a560"><circle cx="270" cy="292" r="8"/><circle cx="297" cy="305" r="7"/><circle cx="467" cy="292" r="8"/></g><g fill="#e6d8f0"><circle cx="322" cy="286" r="8"/><circle cx="439" cy="305" r="7"/></g><path d="M270 318v-22m27 22v-16m25 16v-24m117 24v-23m28 23v-15" stroke="#4f8352" stroke-width="5"/>',
    autumn: '<g fill="#ca6745"><path d="m264 274 12 17 20-5-12 18 13 17-21-5-12 19-3-21-21-5 18-11zM471 262l12 17 20-5-12 18 13 17-21-5-12 19-3-21-21-5 18-11z"/></g>',
    crater: '<path d="M279 301c49-30 105-30 158 0-42 22-116 22-158 0Z" fill="#3c5550"/><path d="M303 301c34-12 69-12 104 0" stroke="#dfad66" stroke-width="7" fill="none"/>',
    temple: '<g transform="translate(470 240)"><path d="M0 72h108L54 0Z" fill="#c75d4e"/><path d="M13 72V38h82v34" fill="#eee0ae"/><path d="M0 39h108" stroke="#8c483e" stroke-width="9"/></g>',
    stars: '<g fill="#f8e7a2"><circle cx="245" cy="128" r="4"/><circle cx="292" cy="92" r="3"/><circle cx="458" cy="114" r="5"/><circle cx="517" cy="163" r="3"/></g>',
    grass: '<path d="M217 319c18-47 32-18 44 0m18 0c16-58 35-24 45 0m100 0c15-55 34-23 45 0m18 0c16-41 30-18 43 0" stroke="#94ae58" stroke-width="7"/>',
    mist: '<path d="M197 275c58-29 86 13 143-5s95 18 144-4 82 13 117-3v52H197Z" fill="#edf1df" opacity=".63"/>',
    river: '<path d="M304 400c-11-65 43-71 48-122 3-36-24-63 7-106l38 17c-23 36-10 65-6 100 6 51-52 66-39 111Z" fill="#78bac2"/><path d="M325 387c-5-31 31-62 24-95" stroke="#d6f0e6" stroke-width="6" fill="none"/>',
    rain: '<g stroke="#bfe4e5" stroke-width="6" stroke-linecap="round"><path d="m272 132-13 29m48-56-14 30m156-13-13 30m56 15-13 29"/></g><path d="M226 214c20-29 68-24 76 5 35-25 89 2 73 42H183c-5-29 21-51 43-47Z" fill="#eef4e6" opacity=".72"/>',
  }[detail]
  return '<g transform="translate(0 -2)">' + summit + ornament + '</g>'
}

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
