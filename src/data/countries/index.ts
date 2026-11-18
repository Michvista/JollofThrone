import { Country } from '../../types/Country';
import { nigeria } from './nigeria';
import { ghana } from './ghana';
import { senegal } from './senegal';
import { ivoryCoast } from './ivory-coast';
import { gambia } from './gambia';
import { guinea } from './guinea';
import { guineaBissau } from './guinea-bissau';
import { liberia } from './liberia';
import { mali } from './mali';
import { mauritania } from './mauritania';
import { niger } from './niger';
import { sierraLeone } from './sierra-leone';
import { togo } from './togo';
import { benin } from './benin';
import { burkinaFaso } from './burkina-faso';
import { capeVerde } from './cape-verde';

export const ALL_COUNTRIES: Country[] = [
  nigeria,
  ghana,
  senegal,
  ivoryCoast,
  gambia,
  guinea,
  guineaBissau,
  liberia,
  mali,
  mauritania,
  niger,
  sierraLeone,
  togo,
  benin,
  burkinaFaso,
  capeVerde,
];

export const COUNTRIES_MAP: Record<string, Country> = Object.fromEntries(
  ALL_COUNTRIES.map((c) => [c.id, c])
);
