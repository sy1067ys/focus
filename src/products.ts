import {
  lineupTee,
  lineupBeanie,
  teeFront,
  teeBack,
  beanieBlack,
  beanieGray,
  beanieBlackModel,
  beanieGrayModel,
} from './lineup-images'

export const CATEGORIES = ['T-shirts', 'Headwear'] as const
export type Category = (typeof CATEGORIES)[number]

export const CATEGORY_LABELS: Record<Category, string> = {
  'T-shirts': 'Tシャツ',
  Headwear: '帽子',
}

export type Product = {
  id: string
  name: string
  nameJa: string
  category: Category
  description: string
  colors: string[]
  cover: { src: string; alt: string }
  images: { src: string; label: string; alt: string }[]
}

export const FIRST_DROP: Product = {
  id: 'focus-logo-tee',
  name: 'FOCUS Logo Tee',
  nameJa: 'FOCUS ロゴTシャツ',
  category: 'T-shirts',
  description: 'ブラックのボディに白のグラフィック。正面にはFOCUSの文字、背面の裾には照準をかたどったシンボルを配した一枚です。',
  colors: ['ブラック'],
  cover: { src: lineupTee, alt: 'ブラックのFOCUS ロゴTシャツの表面と背面' },
  images: [
    { src: teeFront, label: '表面', alt: '表面に白いFOCUSロゴを配した黒のTシャツ' },
    { src: teeBack, label: '背面', alt: '背面の裾に白いターゲットマークを配した黒のTシャツ' },
  ],
}

export const PRODUCTS: Product[] = [
  FIRST_DROP,
  {
    id: 'focus-target-beanie',
    name: 'FOCUS Target Beanie',
    nameJa: 'FOCUS ターゲット ビーニー',
    category: 'Headwear',
    description: 'FOCUSのシンボルを大きくあしらったニットビーニー。ブラックとグレーのデザインをご覧いただけます。',
    colors: ['ブラック', 'グレー'],
    cover: { src: lineupBeanie, alt: 'ブラックとグレーのFOCUS ターゲット ビーニー' },
    images: [
      { src: beanieBlack, label: 'ブラック', alt: 'ブラックのビーニーのデザイン' },
      { src: beanieGray, label: 'グレー', alt: 'グレーのビーニーのデザイン' },
      { src: beanieBlackModel, label: 'ブラック着用', alt: 'ブラックのビーニーの着用イメージ' },
      { src: beanieGrayModel, label: 'グレー着用', alt: 'グレーのビーニーの着用イメージ' },
    ],
  },
]
