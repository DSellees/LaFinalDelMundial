/** Peer-to-peer Bizum details for the event contribution. */
export const BIZUM_PHONE_E164 = '+34684399478'
export const BIZUM_PHONE_DISPLAY = '+34 684 399 478'
export const BIZUM_AMOUNT_EUR = 10
export const BIZUM_AMOUNT_LABEL = '10,00 €'

export interface BizumBank {
  id: string
  name: string
  /** Google Play applicationId (verified). */
  androidPackage: string
  /** App Store numeric id (verified). */
  iosAppId: string
  /** Best-effort custom URL schemes (tried before falling back to the store). */
  iosSchemes?: readonly string[]
}

/**
 * Major Spanish banks with Bizum.
 * Packages / App Store ids verified against Play Store & App Store listings.
 * Custom schemes only open the app shell — there is no public deep link into Bizum P2P.
 */
export const BIZUM_BANKS: readonly BizumBank[] = [
  {
    id: 'imagin',
    name: 'imagin',
    androidPackage: 'com.imaginbank.app',
    iosAppId: '1069665204',
    iosSchemes: ['imaginbank://bizum/enviar'],
  },
  {
    id: 'revolut',
    name: 'Revolut',
    androidPackage: 'com.revolut.revolut',
    iosAppId: '932493382',
    iosSchemes: ['revolut://'],
  },
  {
    id: 'sabadell',
    name: 'Sabadell',
    androidPackage: 'net.inverline.bancosabadell.officelocator.android',
    iosAppId: '347887638',
    iosSchemes: ['bancsabadell://', 'sabadell://'],
  },
  {
    id: 'bbva',
    name: 'BBVA',
    androidPackage: 'com.bbva.bbvacontigo',
    iosAppId: '389926222',
    iosSchemes: ['bbva://', 'bbvacontigo://'],
  },
  {
    id: 'caixabank',
    name: 'CaixaBank',
    androidPackage: 'es.lacaixa.mobile.android.newwapicon',
    iosAppId: '389026296',
    iosSchemes: ['caixabank://', 'caixabanknow://'],
  },
  {
    id: 'santander',
    name: 'Santander',
    androidPackage: 'es.bancosantander.apps',
    iosAppId: '368094623',
    iosSchemes: ['santander-app://', 'santander://'],
  },
  {
    id: 'ing',
    name: 'ING',
    androidPackage: 'www.ing.mobile',
    iosAppId: '372200080',
    iosSchemes: ['ingbankes://', 'ingnlbanking://'],
  },
  {
    id: 'bankinter',
    name: 'Bankinter',
    androidPackage: 'com.bankinter.launcher',
    iosAppId: '391810222',
    iosSchemes: ['bankinter://'],
  },
  {
    id: 'openbank',
    name: 'Openbank',
    androidPackage: 'es.openbank.mobile',
    iosAppId: '1441935806',
    iosSchemes: ['openbank://'],
  },
  {
    id: 'abanca',
    name: 'ABANCA',
    androidPackage: 'com.abanca.bancamovil.particulares',
    iosAppId: '586129249',
    iosSchemes: ['abanca://'],
  },
  {
    id: 'unicaja',
    name: 'Unicaja',
    androidPackage: 'es.unicaja.unicajamovil',
    iosAppId: '474922729',
    iosSchemes: ['unicaja://'],
  },
  {
    id: 'kutxabank',
    name: 'Kutxabank',
    androidPackage: 'com.kutxabank.android',
    iosAppId: '511821017',
    iosSchemes: ['kutxabank://'],
  },
  {
    id: 'ibercaja',
    name: 'Ibercaja',
    androidPackage: 'es.ibercaja.ibercajaapp',
    iosAppId: '427147208',
    iosSchemes: ['ibercaja://'],
  },
] as const

function isAndroid() {
  return /Android/i.test(navigator.userAgent)
}

function isIOS() {
  return /iPhone|iPad|iPod/i.test(navigator.userAgent)
}

export function playStoreUrl(androidPackage: string) {
  return `https://play.google.com/store/apps/details?id=${androidPackage}`
}

export function appStoreUrl(iosAppId: string) {
  return `https://apps.apple.com/es/app/id${iosAppId}`
}

function appStoreDeepLink(iosAppId: string) {
  return `itms-apps://apps.apple.com/app/id${iosAppId}`
}

/** Works on HTTP LAN (clipboard API often fails outside HTTPS). */
export function copyTextReliable(text: string): boolean {
  try {
    const area = document.createElement('textarea')
    area.value = text
    area.setAttribute('readonly', '')
    area.style.position = 'fixed'
    area.style.top = '0'
    area.style.left = '0'
    area.style.opacity = '0'
    document.body.appendChild(area)
    area.focus()
    area.select()
    area.setSelectionRange(0, text.length)
    const ok = document.execCommand('copy')
    area.remove()
    if (ok) return true
  } catch {
    // fall through
  }

  return false
}

export async function copyBizumPaymentDetails(concept: string): Promise<boolean> {
  const payload = [
    `Bizum: ${BIZUM_PHONE_E164}`,
    `Importe: ${BIZUM_AMOUNT_LABEL}`,
    `Concepto: ${concept}`,
  ].join('\n')

  if (copyTextReliable(payload)) return true

  try {
    await navigator.clipboard.writeText(payload)
    return true
  } catch {
    return copyTextReliable(BIZUM_PHONE_E164)
  }
}

/** Opens via custom scheme when known; falls back to Play Store. */
function openAndroidBank(bank: BizumBank) {
  const play = playStoreUrl(bank.androidPackage)
  const deepLink = (bank.iosSchemes ?? []).find(Boolean)
  let left = false
  const onVisibility = () => {
    if (document.hidden) left = true
  }
  document.addEventListener('visibilitychange', onVisibility)

  if (deepLink) {
    // e.g. imaginbank://bizum/enviar — also works on Android when registered.
    const path = deepLink.replace(/^[a-z][a-z0-9+.-]*:\/\//i, '')
    const scheme = deepLink.split('://')[0]!
    const fallback = encodeURIComponent(play)
    window.location.href =
      `intent://${path}#Intent;scheme=${scheme};package=${bank.androidPackage};` +
      `S.browser_fallback_url=${fallback};end`
  } else {
    window.location.href = `market://details?id=${bank.androidPackage}`
  }

  window.setTimeout(() => {
    document.removeEventListener('visibilitychange', onVisibility)
    if (!left && !document.hidden) {
      // Last resort: try the raw scheme, then Play Store.
      if (deepLink) window.location.href = deepLink
      else window.location.href = play
    }
  }, 900)
}

/** Opens via custom scheme when known; falls back to App Store. */
function openIOSBank(bank: BizumBank) {
  const storeItms = appStoreDeepLink(bank.iosAppId)
  const storeHttps = appStoreUrl(bank.iosAppId)
  const deepLink = (bank.iosSchemes ?? []).find(Boolean)
  let leftForApp = false

  const onVisibility = () => {
    if (document.hidden) leftForApp = true
  }
  document.addEventListener('visibilitychange', onVisibility)

  window.location.href = deepLink ?? storeItms

  window.setTimeout(() => {
    document.removeEventListener('visibilitychange', onVisibility)
    if (!leftForApp && !document.hidden) {
      window.location.href = deepLink ? storeItms : storeHttps
    }
  }, 900)
}

/**
 * Copies payment details, then opens the selected bank app (or its store page).
 */
export async function openBankForBizum(
  bank: BizumBank,
  concept: string,
): Promise<{ copied: boolean }> {
  const copied = await copyBizumPaymentDetails(concept)

  if (isAndroid()) {
    openAndroidBank(bank)
    return { copied }
  }

  if (isIOS()) {
    openIOSBank(bank)
    return { copied }
  }

  window.open(playStoreUrl(bank.androidPackage), '_blank', 'noopener,noreferrer')
  return { copied }
}
