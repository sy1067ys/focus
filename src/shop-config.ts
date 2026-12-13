// ここで参照する環境変数には、公開してよいURLだけを設定してください。
function publicUrl(value: string | undefined): string | undefined {
  if (!value?.trim()) return undefined
  try {
    const url = new URL(value.trim())
    if (url.protocol === 'https:' && !url.username && !url.password) return url.href
  } catch {
    return undefined
  }
}

const orderUrl = publicUrl(import.meta.env.VITE_FOCUS_TEE_ORDER_URL)
const legalUrl = publicUrl(import.meta.env.VITE_FOCUS_LEGAL_URL)
const storePrivacyUrl = publicUrl(import.meta.env.VITE_FOCUS_STORE_PRIVACY_URL)
const priceYen = Number(import.meta.env.VITE_FOCUS_TEE_PRICE_YEN)
const order = orderUrl && legalUrl && storePrivacyUrl ? {
  url: orderUrl,
  legalUrl,
  privacyUrl: storePrivacyUrl,
  priceYen: Number.isSafeInteger(priceYen) && priceYen > 0 ? priceYen : undefined,
  shippingNote: import.meta.env.VITE_FOCUS_TEE_SHIPPING_NOTE?.trim(),
} : null

export const SHOP = {
  brandName: 'FOCUS',
  tagline: '人生に集点を',
  concept: 'Focus point on life…..',
  operator: 'YOICHI',
  announcement: order
    ? '初回のFOCUS ロゴTシャツの販売ページを公開しました。'
    : '初回のFOCUS ロゴTシャツは発売準備中です。',
  shippingNote: 'お支払い方法、送料、発送予定は販売開始時にご案内します。',
  returnsNote: '返品・交換の条件と手続きは販売開始時にご案内します。',
  noticeUrl: publicUrl(import.meta.env.VITE_FOCUS_RELEASE_NOTICE_URL),
  instagramUrl: publicUrl(import.meta.env.VITE_FOCUS_INSTAGRAM_URL),
  contactUrl: publicUrl(import.meta.env.VITE_FOCUS_CONTACT_URL),
  // 販売先でサイズ別在庫・送料・返品条件・決済と注文確認を管理します。
  order,
}
