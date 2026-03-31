export interface PoliticalParty {
  id: string;
  name: string;
  leader: string;
  description: string;
}

export const TAMIL_NADU_PARTIES: PoliticalParty[] = [
  {
    id: 'tvk',
    name: 'TVK (Tamilaga Vettri Kazhagam)',
    leader: 'Vijay',
    description: 'Actor Vijay seated on an ornate chair in traditional Tamil attire'
  },
  {
    id: 'dmk',
    name: 'DMK (Dravida Munnetra Kazhagam)',
    leader: 'M.K. Stalin',
    description: 'M.K. Stalin seated on an ornate chair wearing white dhoti and shirt with sunglasses'
  },
  {
    id: 'admk',
    name: 'ADMK (All India Anna Dravida Munnetra Kazhagam)',
    leader: 'Edappadi K. Palaniswami',
    description: 'Edappadi K. Palaniswami seated on an ornate chair in traditional white attire'
  }
];
