export type LL = [number, number];
export const OUTLINE_RAW: LL[] = [[92.673, 22.041], [92.652, 21.324], [92.303, 21.475], [92.369, 20.671], [92.083, 21.192], [92.025, 21.702], [91.835, 22.183], [91.417, 22.765], [90.496, 22.805], [90.587, 22.393], [90.273, 21.836], [89.847, 22.039], [89.702, 21.857], [89.419, 21.966], [89.032, 22.056], [88.876, 22.879], [88.53, 23.631], [88.7, 24.234], [88.084, 24.502], [88.306, 24.866], [88.932, 25.239], [88.21, 25.768], [88.563, 26.447], [89.355, 26.014], [89.832, 25.965], [89.921, 25.27], [90.872, 25.133], [91.8, 25.147], [92.376, 24.977], [91.915, 24.13], [91.468, 24.073], [91.159, 23.504], [91.706, 22.985], [91.87, 23.624], [92.146, 23.627], [92.673, 22.041]];

// Chaikin smoothing so the coarse outline reads as a coastline/border at high zoom.
const chaikin = (p: LL[], n: number): LL[] => {
  let q = p;
  for (let k = 0; k < n; k++) {
    const r: LL[] = [];
    for (let i = 0; i < q.length; i++) {
      const a = q[i], b = q[(i + 1) % q.length];
      r.push([0.75 * a[0] + 0.25 * b[0], 0.75 * a[1] + 0.25 * b[1]]);
      r.push([0.25 * a[0] + 0.75 * b[0], 0.25 * a[1] + 0.75 * b[1]]);
    }
    q = r;
  }
  return q;
};
export const OUTLINE: LL[] = chaikin(OUTLINE_RAW, 2);

export const RIVERS: {name: string; p: LL[]; w: number}[] = [
  {name: 'padma', w: 3, p: [[88.35, 24.95], [88.6, 24.35], [89.0, 24.12], [89.5, 23.9], [89.8, 23.62], [90.3, 23.42], [90.65, 23.3], [90.75, 23.0]]},
  {name: 'jamuna', w: 3, p: [[89.8, 25.75], [89.7, 25.3], [89.75, 24.8], [89.72, 24.4], [89.78, 24.1], [89.75, 23.88]]},
  {name: 'meghna', w: 3, p: [[91.2, 24.6], [91.0, 24.35], [90.9, 24.0], [90.7, 23.6], [90.65, 23.3], [90.72, 22.8], [90.95, 22.4], [91.05, 21.95]]},
  {name: 'surma', w: 2, p: [[92.2, 25.0], [91.87, 24.88], [91.4, 24.75], [91.15, 24.55]]},
  {name: 'karnaphuli', w: 2, p: [[92.2, 22.65], [91.98, 22.42], [91.82, 22.25]]},
  {name: 'madhumati', w: 2, p: [[89.4, 23.5], [89.55, 23.05], [89.7, 22.6], [89.8, 22.1]]},
  {name: 'kirtankhola', w: 2, p: [[90.45, 22.95], [90.38, 22.75], [90.5, 22.55], [90.65, 22.3], [90.7, 21.95]]},
  {name: 'teesta', w: 2, p: [[88.75, 26.3], [89.1, 26.0], [89.5, 25.6], [89.7, 25.4]]},
  {name: 'karatoya', w: 2, p: [[88.55, 26.25], [88.7, 25.75], [89.0, 25.4], [89.3, 25.1]]},
  {name: 'gomti', w: 2, p: [[91.55, 23.55], [91.25, 23.47], [91.0, 23.4], [90.8, 23.25]]},
];

export const P: Record<string, LL> = {
  dhaka: [90.41, 23.81], jessore: [89.21, 23.17], khulna: [89.55, 22.82], satkhira: [89.07, 22.72],
  narail: [89.5, 23.17], magura: [89.42, 23.48], jhenaidah: [89.17, 23.54], kushtia: [89.12, 23.9],
  chougachha: [89.0, 23.05], bongaon: [88.83, 23.03], feni: [91.4, 23.02], meherpur: [88.63, 23.76],
  kurigram: [89.65, 25.81], lalmonirhat: [89.45, 25.92], sunamganj: [91.4, 25.07],
  chattogram: [91.8, 22.34], kalurghat: [91.9, 22.37], ramgarh: [91.73, 22.98], halishahar: [91.78, 22.33],
  patenga: [91.8, 22.24], sitakunda: [91.66, 22.62], cox: [91.98, 21.45],
  tangail: [89.92, 24.25], sakhipur: [90.17, 24.33], poli: [89.98, 24.15], jamalpur: [89.94, 24.92],
  sherpur: [90.02, 25.02], sirajganj: [89.7, 24.45],
  mymensingh: [90.4, 24.75], haluaghat: [90.07, 25.1], telikhali: [90.1, 25.02], phulpur: [90.37, 24.93],
  bhaluka: [90.38, 24.4], tarakanda: [90.2, 24.8], shambhuganj: [90.44, 24.7],
  sylhet: [91.87, 24.9], khadimnagar: [91.94, 24.95], zakiganj: [92.35, 24.87], srimangal: [91.73, 24.31],
  moulvibazar: [91.78, 24.48], habiganj: [91.41, 24.38],
  rajshahi: [88.6, 24.37], chapai: [88.28, 24.6], natore: [89.0, 24.42],
  barisal: [90.37, 22.7], gaurnadi: [90.23, 22.97], patuakhali: [90.33, 22.36], bhola: [90.65, 22.69],
  cumilla: [91.18, 23.46], cumillaCant: [91.12, 23.5], gomti: [91.0, 23.4],
  rangpur: [89.25, 25.75], damdama: [89.28, 25.7], saidpur: [88.9, 25.78],
  dinajpur: [88.64, 25.63], chirirbandar: [88.85, 25.65], birol: [88.44, 25.93], hakimpur: [89.03, 25.28],
  nawabganj: [88.9, 25.33], ghoraghat: [89.3, 25.25], birganj: [88.65, 25.88], kanchan: [88.66, 25.58],
  parbatipur: [88.93, 25.65], kolkata: [88.36, 22.57], agartala: [91.28, 23.83],
};

// projection: base map (zoom 1) is ~1054 x 1480 px, centred on the canvas.
const K = 235, COS = 0.915;
export const base = (ll: LL): [number, number] => [(ll[0] - 87.9) * COS * K, (26.8 - ll[1]) * K];
export type Cam = {lon: number; lat: number; z: number};
export const toScreen = (ll: LL, cam: Cam): [number, number] => {
  const [x, y] = base(ll), [cx, cy] = base([cam.lon, cam.lat]);
  return [540 + (x - cx) * cam.z, 960 + (y - cy) * cam.z];
};
