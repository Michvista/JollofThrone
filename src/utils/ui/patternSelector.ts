import React from 'react';
import { NigeriaPattern } from '../../components/patterns/NigeriaPattern';
import { GhanaPattern } from '../../components/patterns/GhanaPattern';
import { SenegalPattern } from '../../components/patterns/SenegalPattern';
import { IvoryCoastPattern } from '../../components/patterns/IvoryCoastPattern';
import { GambiaPattern } from '../../components/patterns/GambiaPattern';
import { GuineaPattern } from '../../components/patterns/GuineaPattern';
import { GuineaBissauPattern } from '../../components/patterns/GuineaBissauPattern';
import { LiberiaPattern } from '../../components/patterns/LiberiaPattern';
import { MaliPattern } from '../../components/patterns/MaliPattern';
import { MauritaniaPattern } from '../../components/patterns/MauritaniaPattern';
import { NigerPattern } from '../../components/patterns/NigerPattern';
import { SierraLeonePattern } from '../../components/patterns/SierraLeonePattern';
import { TogoPattern } from '../../components/patterns/TogoPattern';
import { BeninPattern } from '../../components/patterns/BeninPattern';
import { BurkinaFasoPattern } from '../../components/patterns/BurkinaFasoPattern';
import { CapeVerdePattern } from '../../components/patterns/CapeVerdePattern';

const PATTERN_COMPONENTS: Record<string, React.FC<{ opacity?: number }>> = {
  nigeria: NigeriaPattern,
  ghana: GhanaPattern,
  senegal: SenegalPattern,
  'ivory-coast': IvoryCoastPattern,
  gambia: GambiaPattern,
  guinea: GuineaPattern,
  'guinea-bissau': GuineaBissauPattern,
  liberia: LiberiaPattern,
  mali: MaliPattern,
  mauritania: MauritaniaPattern,
  niger: NigerPattern,
  'sierra-leone': SierraLeonePattern,
  togo: TogoPattern,
  benin: BeninPattern,
  'burkina-faso': BurkinaFasoPattern,
  'cape-verde': CapeVerdePattern,
};

export const patternSelector = {
  getPattern(countryId: string): React.FC<{ opacity?: number }> {
    return PATTERN_COMPONENTS[countryId] || NigeriaPattern;
  },
};
