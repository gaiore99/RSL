export type Player = {
  id: string;
  name: string;
  team?: string;
  position?: 'GK'|'DEF'|'MID'|'FWD';
  splIndex: number;
  motm?: boolean;
  events?: Partial<Record<EventKey, number>>;
};

export type EventKey =
  | 'minutes_1to59'
  | 'minutes_60plus'
  | 'goal_gk_def'
  | 'goal_mid'
  | 'goal_fwd'
  | 'assist'
  | 'clean_sheet_gk_def'
  | 'clean_sheet_mid'
  | 'pen_missed'
  | 'own_goal'
  | 'yellow'
  | 'red'
  | 'saves_3'
  | 'conceded_gk_def_2'
  | 'sot_bonus_att'
  | 'sot_bonus_def'
  | 'big_chance_crea_mid_fwd'
  | 'big_chance_crea_def';

export type ScoredPlayer = Player & { points: number; bonus: number };

export function calcBonus(players: Player[]): Map<string, number> {
  const sorted = [...players].sort((a,b) => b.splIndex - a.splIndex || a.name.localeCompare(b.name));
  const groups: {score:number; players: Player[]}[] = [];
  for (const p of sorted){
    const last = groups[groups.length-1];
    if (last && last.score === p.splIndex) last.players.push(p); else groups.push({score: p.splIndex, players:[p]});
  }
  const g1 = groups[0], g2 = groups[1], g3 = groups[2];
  const map = new Map<string, number>();
  if (!g1) return map;
  if (g1.players.length > 1){
    g1.players.forEach(p => add(map,p.id,3));
    if (g2 && g2.players.length) add(map, g2.players[0].id, 1);
  } else {
    add(map, g1.players[0].id, 3);
    if (g2){
      if (g2.players.length > 1){
        g2.players.forEach(p => add(map,p.id,2));
      } else {
        add(map, g2.players[0].id, 2);
        if (g3){
          if (g3.players.length > 1) g3.players.forEach(p => add(map,p.id,1));
          else add(map, g3.players[0].id, 1);
        }
      }
    }
  }
  for (const p of players){ if (p.motm) add(map,p.id,2); }
  return map;
}

function add(m: Map<string,number>, k: string, v: number){ m.set(k, (m.get(k)||0)+v); }

export function calcOtherPoints(p: Player): number {
  const e = p.events || {};
  const v = (k: EventKey) => e[k] || 0;
  return (
    v('minutes_1to59') * 1 +
    v('minutes_60plus') * 2 +
    v('goal_gk_def') * 6 +
    v('goal_mid') * 5 +
    v('goal_fwd') * 4 +
    v('assist') * 3 +
    v('clean_sheet_gk_def') * 4 +
    v('clean_sheet_mid') * 1 +
    v('pen_missed') * -2 +
    v('own_goal') * -2 +
    v('yellow') * -1 +
    v('red') * -3 +
    v('saves_3') * 1 +
    v('conceded_gk_def_2') * -1 +
    v('sot_bonus_att') * 1 +
    v('sot_bonus_def') * 1 +
    v('big_chance_crea_mid_fwd') * 1 +
    v('big_chance_crea_def') * 1
  );
}

export function mergePoints(players: Player[]): ScoredPlayer[] {
  const bonus = calcBonus(players);
  return players.map(p => ({
    ...p,
    bonus: bonus.get(p.id) || 0,
    points: (bonus.get(p.id) || 0) + calcOtherPoints(p)
  })).sort((a,b) => b.points - a.points || b.splIndex - a.splIndex);
}
