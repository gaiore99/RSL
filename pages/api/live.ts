import type { NextApiRequest, NextApiResponse } from 'next';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const data = {
    matchId: 'RSL-XYZ-001',
    status: 'LIVE',
    minute: 72,
    players: [
      { id: '1', name: 'Cristiano Ronaldo', team: 'Al Nassr', position: 'FWD', splIndex: 54.4, motm: true,
        events: { minutes_60plus: 1, goal_fwd: 1, assist: 1, sot_bonus_att: 1 } },
      { id: '2', name: 'Sadio Mané', team: 'Al Nassr', position: 'FWD', splIndex: 47.2,
        events: { minutes_60plus: 1, goal_fwd: 1, sot_bonus_att: 1 } },
      { id: '3', name: 'Ruben Neves', team: 'Al Hilal', position: 'MID', splIndex: 39.8,
        events: { minutes_60plus: 1, assist: 1, clean_sheet_mid: 1, big_chance_crea_mid_fwd: 1 } },
      { id: '4', name: 'Koulibaly', team: 'Al Hilal', position: 'DEF', splIndex: 39.8,
        events: { minutes_60plus: 1, clean_sheet_gk_def: 1, sot_bonus_def: 1 } }
    ]
  };
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json(data);
}
