// ============================================
// API CLIENT - إدارة الاتصال بقاعدة البيانات
// ============================================

const ApiClient = {
    pendingRequests: new Map(),
    requestQueue: [],
    isProcessingQueue: false,
    
    generateRequestKey(action, payload) {
        if (payload && payload.id) {
            return `${action}-${payload.id}`;
        }
        if (payload && payload.device_id) {
            return `${action}-${payload.device_id}`;
        }
        let hash = 0;
        const str = action + JSON.stringify(payload);
        for (let i = 0; i < str.length; i++) {
            hash = ((hash << 5) - hash) + str.charCodeAt(i);
            hash |= 0;
        }
        return `${action}-${hash}`;
    },
    
    async call(action, payload = {}, options = {}) {
        if (!CONFIG.APPS_SCRIPT_URL) {
            window.Notification?.show('لم يتم إعداد رابط Google Apps Script', 'error');
            throw new Error('APPS_SCRIPT_URL not configured');
        }

        const requestKey = this.generateRequestKey(action, payload);
        
        if (this.pendingRequests.has(requestKey)) {
            console.log('⚠️ طلب مكرر تم منعه:', requestKey);
            return this.pendingRequests.get(requestKey);
        }

        if (options.showLoading && window.UI) {
            window.UI.showLoading();
        }

        const requestPromise = this.executeWithRetry(action, payload, options);
        this.pendingRequests.set(requestKey, requestPromise);

        try {
            const result = await requestPromise;
            return result;
        } finally {
            this.pendingRequests.delete(requestKey);
            if (options.showLoading && window.UI) {
                window.UI.hideLoading();
            }
        }
    },
    
    async executeWithRetry(action, payload, options, retryCount = 0) {
        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), CONFIG.API_TIMEOUT);

            const formData = new FormData();
            formData.append('action', action);
            formData.append('payload', JSON.stringify(payload));

            const response = await fetch(CONFIG.APPS_SCRIPT_URL, {
                method: 'POST',
                body: formData,
                signal: controller.signal
            });

            clearTimeout(timeoutId);

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            const data = await response.json();
            
            if (!data.success) {
                throw new Error(data.error || 'فشل العملية');
            }

            return data;

        } catch (error) {
            console.error(`API Error (محاولة ${retryCount + 1}):`, error);

            let errorMessage = 'حدث خطأ في الاتصال';
            if (error.name === 'AbortError') {
                errorMessage = 'انتهت مهلة الاتصال';
            } else if (error.message.includes('HTTP 500')) {
                errorMessage = 'خطأ في الخادم';
            } else if (error.message.includes('Network')) {
                errorMessage = 'خطأ في الشبكة';
            } else {
                errorMessage = error.message;
            }

            if (retryCount < CONFIG.API_RETRIES) {
                console.log(`🔄 إعادة المحاولة ${retryCount + 1}/${CONFIG.API_RETRIES}`);
                await new Promise(resolve => setTimeout(resolve, 1000 * (retryCount + 1)));
                return this.executeWithRetry(action, payload, options, retryCount + 1);
            }

            if (!options.silent && window.Notification) {
                window.Notification.show(errorMessage, 'error');
            }

            throw error;
        }
    }
};