import type {LL} from './geo';
export type Ref = LL | string;
export type Dt = {day: string; month: string; year?: string};
export type Pt = {ll: Ref; label?: string; kind?: 'free' | 'hot' | 'enemy' | 'dot' | 'flag'; at?: number; side?: 'l' | 'r'};
export type Route = {p: Ref[]; at: number; len: number; kind?: 'free' | 'allied' | 'enemy'};
export type Scene =
  | {type: 'map'; dur: number; cam: [number, number, number]; cam2?: [number, number, number]; head?: string; date?: Dt; dateAt?: number; pts?: Pt[]; routes?: Route[]; ring?: {ll: Ref; at: number; len: number; r0?: number}; dhaka?: boolean}
  | {type: 'date'; dur: number; day: string; month: string; year?: string; place?: string; flashes?: boolean; flag?: boolean}
  | {type: 'flag'; dur: number; place: string; date?: Dt; bamboo?: boolean}
  | {type: 'radio'; dur: number; dates: (Dt & {at: number})[]; strikeAt?: number; place?: string}
  | {type: 'bridge'; dur: number; place: string; date?: Dt; blastAt: number}
  | {type: 'river'; dur: number; place: string; date?: Dt}
  | {type: 'para'; dur: number; place: string; date?: Dt}
  | {type: 'crowd'; dur: number; place: string; date?: Dt}
  | {type: 'timeline'; dur: number; place?: string; items: (Dt & {at: number; note?: string; flag?: boolean; dim?: boolean})[]; ticks?: number}
  | {type: 'memorial'; dur: number; place: string; date?: Dt};
export type Doc = {id: string; file: string; place: string; sub?: string; date: Dt; focus: Ref; scenes: Scene[]};
