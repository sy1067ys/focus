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

export const SHOP = {
  brandName: 'FOCUS',
  tagline: '人生に集点を',
  concept: 'Focus point on life…..',
  operator: 'YOICHI',
  noticeUrl: publicUrl(import.meta.env.VITE_FOCUS_RELEASE_NOTICE_URL),
  instagramUrl: publicUrl(import.meta.env.VITE_FOCUS_INSTAGRAM_URL),
  contactUrl: publicUrl(import.meta.env.VITE_FOCUS_CONTACT_URL),
  // 販売先でサイズ別在庫・送料・返品条件・決済と注文確認を管理します。
  order: orderUrl && legalUrl && storePrivacyUrl
    ? { url: orderUrl, legalUrl, privacyUrl: storePrivacyUrl }
    : null,
}
