const ImageManager = {
    images: {},
    storageKey: 'device_images',
    
    init() {
        this.loadImages();
    },
    
    loadImages() {
        try {
            const stored = localStorage.getItem(this.storageKey);
            if (stored) {
                this.images = JSON.parse(stored);
            } else {
                this.images = {};
            }
        } catch (e) {
            console.error('Failed to load images:', e);
            this.images = {};
        }
    },
    
    saveImages() {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(this.images));
        } catch (e) {
            console.error('Failed to save images:', e);
        }
    },
    
    addImage(deviceId, imageData, imageType = 'jpg') {
        if (!deviceId) return false;
        
        if (!this.images[deviceId]) {
            this.images[deviceId] = [];
        }
        
        const imageId = Date.now() + '_' + Math.random().toString(36).substr(2, 8);
        
        this.images[deviceId].push({
            id: imageId,
            data: imageData,
            type: imageType,
            timestamp: new Date().toISOString(),
            deviceId: deviceId
        });
        
        this.saveImages();
        return imageId;
    },
    
    getImages(deviceId) {
        if (!deviceId) return [];
        return this.images[deviceId] || [];
    },
    
    deleteImage(deviceId, imageId) {
        if (!deviceId || !imageId) return false;
        
        if (this.images[deviceId]) {
            this.images[deviceId] = this.images[deviceId].filter(img => img.id !== imageId);
            if (this.images[deviceId].length === 0) {
                delete this.images[deviceId];
            }
            this.saveImages();
            return true;
        }
        return false;
    },
    
    deleteAllImages(deviceId) {
        if (!deviceId) return false;
        
        if (this.images[deviceId]) {
            delete this.images[deviceId];
            this.saveImages();
            return true;
        }
        return false;
    },
    
    async loadAllImages() {
        const devices = StateManager.state.devices;
        for (const device of devices) {
            if (device.id && this.images[device.id]) {
                continue;
            }
        }
    },
    
    renderImageGallery(deviceId) {
        const images = this.getImages(deviceId);
        
        if (images.length === 0) {
            return `
                <div class="image-gallery-empty" style="text-align: center; padding: 2rem;">
                    <i class="fas fa-camera" style="font-size: 3rem; color: var(--text-muted); margin-bottom: 1rem; display: block;"></i>
                    <p>لا توجد صور لهذا الجهاز</p>
                    <button class="btn btn-primary mt-3" onclick="ImageUploader.showUploadModal('${deviceId}')">
                        <i class="fas fa-upload"></i> رفع صورة
                    </button>
                </div>
            `;
        }
        
        let html = `
            <div style="margin-bottom: 1rem; text-align: center;">
                <button class="btn btn-primary" onclick="ImageUploader.showUploadModal('${deviceId}')">
                    <i class="fas fa-plus"></i> إضافة صورة جديدة
                </button>
                <button class="btn btn-danger" onclick="if(confirm('هل أنت متأكد من حذف جميع الصور؟')) ImageManager.deleteAllImages('${deviceId}'); App.showDeviceImages('${deviceId}')" style="margin-right: 0.5rem;">
                    <i class="fas fa-trash"></i> حذف الكل
                </button>
            </div>
            <div class="image-gallery" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 1rem;">
        `;
        
        images.forEach(image => {
            html += `
                <div class="image-item" style="position: relative; background: var(--surface-hover); border-radius: var(--radius-lg); overflow: hidden; border: 1px solid var(--border-light);">
                    <img src="${image.data}" alt="صورة الجهاز" style="width: 100%; height: 200px; object-fit: cover; cursor: pointer;" onclick="window.open('${image.data}', '_blank')">
                    <div style="padding: 0.5rem; display: flex; justify-content: space-between; align-items: center;">
                        <span class="text-small">${new Date(image.timestamp).toLocaleDateString('ar-EG')}</span>
                        <button class="btn btn-danger btn-sm" onclick="if(confirm('هل أنت متأكد من حذف هذه الصورة؟')) { ImageManager.deleteImage('${deviceId}', '${image.id}'); App.showDeviceImages('${deviceId}'); }">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            `;
        });
        
        html += `</div>`;
        return html;
    },
    
    getImagesCount(deviceId) {
        const images = this.getImages(deviceId);
        return images.length;
    },
    
    hasImages(deviceId) {
        const images = this.getImages(deviceId);
        return images.length > 0;
    }
};