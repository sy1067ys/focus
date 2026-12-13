import {
  teeFront,
  teeBack,
  beanieBlack,
  beanieGray,
  beanieBlackModel,
  beanieGrayModel,
} from './lineup-images'

export const CATEGORIES = ['T-shirts', 'Headwear', 'Outerwear', 'Tops', 'Bottoms', 'Knitwear', 'Accessories'] as const
export type Category = (typeof CATEGORIES)[number]

export const CATEGORY_LABELS: Record<Category, string> = {
  'T-shirts': 'Tシャツ',
  Headwear: '帽子',
  Outerwear: 'アウター',
  Tops: 'トップス',
  Bottoms: 'ボトムス',
  Knitwear: 'ニット',
  Accessories: 'アクセサリー',
}

export type Product = {
  id: string
  name: string
  nameJa: string
  category: Category
  description: string
  colors: { name: string; hex: string }[]
  images: string[]
  isNew?: boolean
}

export const FIRST_DROP: Product = {
  id: 'focus-logo-tee',
  name: 'FOCUS Logo Tee',
  nameJa: 'FOCUS ロゴTシャツ',
  category: 'T-shirts',
  description: 'フロントにFOCUSのロゴ、バックの裾にシンボルマークを大きく配したTシャツ。シンプルなブラックに白のグラフィックが映える、ブランドを象徴する一枚です。',
  colors: [{ name: 'Black', hex: '#111111' }],
  images: [teeFront, teeBack],
  isNew: true,
}

export const PRODUCTS: Product[] = [
  FIRST_DROP,
  {
    id: 'focus-target-beanie',
    name: 'FOCUS Target Beanie',
    nameJa: 'FOCUS ターゲット ビーニー',
    category: 'Headwear',
    description: 'シンボルマークのターゲットモチーフを大きくあしらったニットビーニー。ブラックとグレーのデザインをご覧いただけます。',
    colors: [
      { name: 'Black', hex: '#111111' },
      { name: 'Gray', hex: '#a9a9a7' },
    ],
    images: [beanieBlack, beanieGray, beanieBlackModel, beanieGrayModel],
    isNew: true,
  },
]
