export type SupportedLocale = 'en' | 'es' | 'fr' | 'de' | 'zh' | 'ar' | 'hi' | 'pt' | 'ja' | 'ko';

const translations: Record<string, Record<SupportedLocale, string>> = {
  'welcome': {
    en: 'Welcome',
    es: 'Bienvenido',
    fr: 'Bienvenue',
    de: 'Willkommen',
    zh: '欢迎',
    ar: 'مرحبا',
    hi: 'स्वागत है',
    pt: 'Bem-vindo',
    ja: 'ようこそ',
    ko: '환영합니다',
  },
  'sale_completed': {
    en: 'Sale completed successfully',
    es: 'Venta completada exitosamente',
    fr: 'Vente terminée avec succès',
    de: 'Verkauf erfolgreich abgeschlossen',
    zh: '销售成功完成',
    ar: 'تم إتمام البيع بنجاح',
    hi: 'बिक्री सफलतापूर्वक पूरी हुई',
    pt: 'Venda concluída com sucesso',
    ja: '販売が完了しました',
    ko: '판매가 성공적으로 완료되었습니다',
  },
  'product_created': {
    en: 'Product created',
    es: 'Producto creado',
    fr: 'Produit créé',
    de: 'Produkt erstellt',
    zh: '产品已创建',
    ar: 'تم إنشاء المنتج',
    hi: 'उत्पाद बनाया गया',
    pt: 'Produto criado',
    ja: '製品が作成されました',
    ko: '제품이 생성되었습니다',
  },
  'customer_created': {
    en: 'Customer created',
    es: 'Cliente creado',
    fr: 'Client créé',
    de: 'Kunde erstellt',
    zh: '客户已创建',
    ar: 'تم إنشاء العميل',
    hi: 'ग्राहक बनाया गया',
    pt: 'Cliente criado',
    ja: '顧客が作成されました',
    ko: '고객이 생성되었습니다',
  },
  'insufficient_stock': {
    en: 'Insufficient stock',
    es: 'Stock insuficiente',
    fr: 'Stock insuffisant',
    de: 'Unzureichender Bestand',
    zh: '库存不足',
    ar: 'المخزون غير كاف',
    hi: 'अपर्याप्त स्टॉक',
    pt: 'Estoque insuficiente',
    ja: '在庫不足',
    ko: '재고 부족',
  },
  'error_occurred': {
    en: 'An error occurred',
    es: 'Ocurrió un error',
    fr: 'Une erreur est survenue',
    de: 'Ein Fehler ist aufgetreten',
    zh: '发生错误',
    ar: 'حدث خطأ',
    hi: 'एक त्रुटि हुई',
    pt: 'Ocorreu um erro',
    ja: 'エラーが発生しました',
    ko: '오류가 발생했습니다',
  },
};

export class I18nService {
  private static defaultLocale: SupportedLocale = 'en';

  static setDefaultLocale(locale: SupportedLocale): void {
    I18nService.defaultLocale = locale;
  }

  static translate(key: string, locale?: SupportedLocale): string {
    const lang = locale || I18nService.defaultLocale;
    return translations[key]?.[lang] || translations[key]?.en || key;
  }

  static translateWithParams(
    key: string,
    params: Record<string, string | number>,
    locale?: SupportedLocale,
  ): string {
    let message = I18nService.translate(key, locale);
    for (const [param, value] of Object.entries(params)) {
      message = message.replace(`{${param}}`, String(value));
    }
    return message;
  }

  static getSupportedLocales(): SupportedLocale[] {
    return ['en', 'es', 'fr', 'de', 'zh', 'ar', 'hi', 'pt', 'ja', 'ko'];
  }

  static isValidLocale(locale: string): locale is SupportedLocale {
    return I18nService.getSupportedLocales().includes(locale as SupportedLocale);
  }
}