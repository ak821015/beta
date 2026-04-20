const ImageUploader = {
    currentDeviceId: null,
    
    init() {
        this.createUploadModal();
    },
    
    createUploadModal() {
        if (document.getElementById('imageUploadModal')) return;
        
        const modalHTML = `
            <div class="modal" id="imageUploadModal">
                <div class="modal-content" style="max-width: 500px;">
                    <div class="modal-header">
                        <h3 class="modal-title">رفع صورة للجهاز</h3>
                        <button class="modal-close" onclick="UI.closeModal('imageUploadModal')"><i class="fas fa-times"></i></button>
                    </div>
                    <div class="modal-body" id="imageUploadModalBody">
                        <div style="text-align: center; margin-bottom: 1rem;">
                            <div id="imagePreview" style="margin-bottom: 1rem; display: none;">
                                <img id="previewImage" style="max-width: 100%; max-height: 250px; border-radius: var(--radius-lg);">
                            </div>
                            
                            <div class="d-flex gap-2" style="justify-content: center; margin-bottom: 1rem;">
                                <label class="btn btn-primary" style="cursor: pointer;">
                                    <i class="fas fa-images"></i> اختيار من المعرض
                                    <input type="file" id="galleryInput" accept="image/*" style="display: none;" onchange="ImageUploader.handleFileSelect(this)">
                                </label>
                                <button class="btn btn-primary" onclick="ImageUploader.captureFromCamera()">
                                    <i class="fas fa-camera"></i> التقاط صورة
                                </button>
                            </div>
                            
                            <input type="file" id="cameraInput" accept="image/*" capture="environment" style="display: none;" onchange="ImageUploader.handleFileSelect(this)">
                            
                            <div class="form-group">
                                <label class="form-label">ملاحظات على الصورة (اختياري)</label>
                                <textarea id="imageNote" class="form-control" rows="2" placeholder="أضف ملاحظات على هذه الصورة..."></textarea>
                            </div>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button class="btn btn-secondary" onclick="UI.closeModal('imageUploadModal')">إلغاء</button>
                        <button class="btn btn-primary" onclick="ImageUploader.uploadImage()" id="uploadBtn" disabled>
                            <i class="fas fa-upload"></i> رفع الصورة
                        </button>
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', modalHTML);
    },
    
    showUploadModal(deviceId) {
        this.currentDeviceId = deviceId;
        this.selectedImageData = null;
        
        document.getElementById('imagePreview').style.display = 'none';
        document.getElementById('imageNote').value = '';
        document.getElementById('uploadBtn').disabled = true;
        document.getElementById('galleryInput').value = '';
        document.getElementById('cameraInput').value = '';
        
        UI.openModal('imageUploadModal');
    },
    
    captureFromCamera() {
        const cameraInput = document.getElementById('cameraInput');
        if (cameraInput) {
            cameraInput.click();
        }
    },
    
    handleFileSelect(input) {
        if (input.files && input.files[0]) {
            const file = input.files[0];
            
            if (!file.type.startsWith('image/')) {
                Notification.error('الرجاء اختيار ملف صورة صالح');
                return;
            }
            
            if (file.size > 5 * 1024 * 1024) {
                Notification.error('حجم الصورة كبير جداً. الحد الأقصى 5 ميجابايت');
                return;
            }
            
            const reader = new FileReader();
            reader.onload = (e) => {
                this.selectedImageData = e.target.result;
                const previewImg = document.getElementById('previewImage');
                const previewDiv = document.getElementById('imagePreview');
                
                if (previewImg && previewDiv) {
                    previewImg.src = this.selectedImageData;
                    previewDiv.style.display = 'block';
                    document.getElementById('uploadBtn').disabled = false;
                }
            };
            reader.readAsDataURL(file);
        }
    },
    
    async uploadImage() {
        if (!this.selectedImageData) {
            Notification.warning('الرجاء اختيار صورة أولاً');
            return;
        }
        
        if (!this.currentDeviceId) {
            Notification.error('حدث خطأ: لم يتم تحديد الجهاز');
            return;
        }
        
        const note = document.getElementById('imageNote')?.value || '';
        
        UI.showLoading();
        
        try {
            const imageId = ImageManager.addImage(this.currentDeviceId, this.selectedImageData);
            
            if (imageId) {
                await TimelineManager.addEntry(
                    this.currentDeviceId,
                    'تم رفع صورة',
                    note || 'تم إضافة صورة للجهاز',
                    { skipConfirm: true, silent: true }
                );
                
                Notification.success('تم رفع الصورة بنجاح');
                UI.closeModal('imageUploadModal');
                
                if (StateManager.state.currentPage === 'devices') {
                    App.renderDevicesPage();
                } else if (StateManager.state.currentPage === 'dashboard') {
                    App.renderDashboardPage();
                }
                
                App.showDeviceImages(this.currentDeviceId);
            } else {
                throw new Error('فشل حفظ الصورة');
            }
        } catch (error) {
            console.error('Upload error:', error);
            Notification.error('حدث خطأ أثناء رفع الصورة');
        } finally {
            UI.hideLoading();
            this.selectedImageData = null;
        }
    }
};