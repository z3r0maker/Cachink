/**
 * The icons the templates carry, by the Spanish name the slide shows under
 * each. They are Lucide's, the set the product uses (`lucide-react`), and
 * `deck-pieces.ts` draws them with the product's stroke.
 */

import {
  ArrowLeftRight,
  Banknote,
  Calculator,
  ChartColumn,
  CircleCheck,
  Clock,
  CloudOff,
  Coins,
  CreditCard,
  FileText,
  Handshake,
  Lightbulb,
  Package,
  PiggyBank,
  Receipt,
  Rocket,
  ScanBarcode,
  ShieldCheck,
  Smartphone,
  Store,
  Target,
  TrendingUp,
  Users,
  Wallet,
  type LucideIcon,
} from 'lucide-react';

export const ICONS = {
  Cobrar: Banknote,
  Egresos: Receipt,
  Caja: Wallet,
  Cuentas: Calculator,
  Reportes: ChartColumn,
  Negocio: Store,
  Inventario: Package,
  Escanear: ScanBarcode,
  Equipo: Users,
  Teléfono: Smartphone,
  Crecimiento: TrendingUp,
  Ahorro: PiggyBank,
  Listo: CircleCheck,
  Horario: Clock,
  Seguridad: ShieldCheck,
  'Sin conexión': CloudOff,
  Tarjeta: CreditCard,
  Transferencia: ArrowLeftRight,
  Documento: FileText,
  Idea: Lightbulb,
  Meta: Target,
  Lanzamiento: Rocket,
  Acuerdo: Handshake,
  Efectivo: Coins,
} as const satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof ICONS;
