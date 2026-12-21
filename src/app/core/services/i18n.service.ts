import { Injectable, computed, signal } from '@angular/core';

export type AppLanguage = 'en' | 'mr';

const TRANSLATIONS: Record<AppLanguage, Record<string, string>> = {
  en: {
    brand: 'Sai Morya Caterers',
    subtitle: 'Catering Management System',
    dashboard: 'Dashboard',
    submitInquiry: 'Submit Inquiry',
    inquiries: 'Inquiries',
    quotations: 'Quotations',
    orders: 'Orders',
    menus: 'Menu & Packages',
    ingredients: 'Ingredients',
    recipes: 'Recipes',
    workforce: 'Workforce',
    payments: 'Payments',
    inventory: 'Suppliers & Stock',
    reports: 'Reports',
    userManagement: 'User Management',
    businessSettings: 'Business Settings',
    myProfile: 'My Profile',
    logout: 'Logout',
    notifications: 'Notifications',
    noNotifications: 'No notifications yet'
  },
  mr: {
    brand: 'साई मोरया केटरर्स',
    subtitle: 'केटरिंग व्यवस्थापन प्रणाली',
    dashboard: 'डॅशबोर्ड',
    submitInquiry: 'नवीन चौकशी',
    inquiries: 'चौकश्या',
    quotations: 'दरपत्रके (Quotation)',
    orders: 'ऑर्डर्स',
    menus: 'मेनू आणि पॅकेजेस',
    ingredients: 'किराणा माल',
    recipes: 'पाककृती (Recipes)',
    workforce: 'कर्मचारी व्यवस्थापन',
    payments: 'पेमेंट्स',
    inventory: 'पुरवठादार व साठा',
    reports: 'व्यवसाय अहवाल',
    userManagement: 'वापरकर्ता व्यवस्थापन',
    businessSettings: 'व्यवसाय सेटिंग्ज',
    myProfile: 'माझी प्रोफाइल',
    logout: 'बाहेर पडा',
    notifications: 'सूचना',
    noNotifications: 'कोणत्याही सूचना नाहीत'
  }
};

@Injectable({ providedIn: 'root' })
export class I18nService {
  readonly lang = signal<AppLanguage>((localStorage.getItem('smc_lang') as AppLanguage) || 'en');
  readonly dict = computed(() => TRANSLATIONS[this.lang()]);

  setLanguage(lang: AppLanguage): void {
    localStorage.setItem('smc_lang', lang);
    this.lang.set(lang);
  }

  toggleLanguage(): void {
    this.setLanguage(this.lang() === 'en' ? 'mr' : 'en');
  }

  t(key: string): string {
    return this.dict()[key] ?? key;
  }
}
