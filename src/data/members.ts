export type ProfileField = 'age' | 'height' | 'birthday' | 'position' | 'ability' | 'nationality' | 'personality' | 'features'

export interface Member {
  id: string
  name: string
  image: string
  accent: string
  fields: ProfileField[]
}

export const members: Member[] = [
  { id: 'zena', name: 'ZENA', image: 'images/members/member-01.png', accent: '#78e8ff', fields: ['age', 'height', 'birthday', 'position', 'ability', 'features'] },
  { id: 'noba', name: 'NOBA', image: 'images/members/member-02.png', accent: '#ff86c8', fields: ['age', 'height', 'birthday', 'position', 'ability', 'features'] },
  { id: 'aura', name: 'AURA', image: 'images/members/member-03.png', accent: '#65edff', fields: ['age', 'height', 'birthday', 'position', 'ability', 'features'] },
  { id: 'neri', name: 'NERI', image: 'images/members/member-04.png', accent: '#a9f292', fields: ['age', 'height', 'birthday', 'position', 'ability', 'features'] },
  { id: 'lumi', name: 'LUMI', image: 'images/members/member-05.png', accent: '#de9cff', fields: ['age', 'height', 'birthday', 'position', 'ability', 'features'] },
  { id: 'nabi', name: 'NABI', image: 'images/members/member-06.png', accent: '#9c75ff', fields: ['nationality', 'position', 'personality'] },
  { id: 'xia', name: 'XIA', image: 'images/members/member-07.png', accent: '#c58cff', fields: ['nationality', 'position', 'personality'] },
  { id: 'yilin', name: 'YILIN', image: 'images/members/member-08.png', accent: '#ff9bd6', fields: ['nationality', 'position', 'personality'] },
  { id: 'yuju', name: 'YUJU', image: 'images/members/member-09.png', accent: '#ff839f', fields: ['nationality', 'position', 'personality'] },
]
