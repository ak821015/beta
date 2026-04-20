// ============================================
// CONFIGURATION - إعدادات النظام
// ============================================

const CONFIG = {
    // رابط Google Apps Script (قاعدة البيانات) - لا تغيره
    APPS_SCRIPT_URL: 'https://script.google.com/macros/s/AKfycbzoTX3YVK9j3vZefenjiypIW_B2dcQrKKkvsnCFcgO9XuzwrPL3mDriz0wIgFySBEM1/exec',
    
    // رابط Google Apps Script الخاص بالصور - ضع رابطك هنا
    PHOTO_API_URL: 'https://script.google.com/macros/s/AKfycbwlIYwh-SFHk8FkIrBQ6Upe-O2eiEvZqwKhXmKg_k_tXdqFkZz20DkVAqkC4m2bQZe1/exec',
    
    // ⚠️ مهم جداً: استبدل هذا الرابط برابط الـ Worker الخاص بك
    // الرابط يكون شكله كده: https://اسم-الworker.اسم-حسابك.workers.dev/api/alion
    AI_API_URL: 'https://alion-api.alionx100.workers.dev/api/alion',
    
    // قائمة الفنيين
    TECHNICIANS: ['مهندس حسام', 'حسن محمد', 'زياد خالد', 'رضا بودي', 'يوسف محمد', 'علي خالد'],
    
    // إعدادات النظام - لا تغيرها
    API_TIMEOUT: 15000,
    API_RETRIES: 2,
    AUTO_REFRESH_INTERVAL: 30000,
    WORKFLOW_STAGES: ['received', 'diagnosing', 'repairing', 'testing', 'ready', 'delivered'],
    
    // مفاتيح API - فارغة لأنها محمية في Cloudflare
    ALL_AI_KEYS: []
};