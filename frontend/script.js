// ตัวแปรเก็บข้อมูล
const imageInput = document.getElementById('imageInput');
const uploadBox = document.getElementById('uploadBox');
const previewSection = document.getElementById('previewSection');
const previewImage = document.getElementById('previewImage');
const resultSection = document.getElementById('resultSection');
const errorSection = document.getElementById('errorSection');
const coinCount = document.getElementById('coinCount');
const errorMessage = document.getElementById('errorMessage');

// URL ของ Backend
const API_URL = 'http://localhost:5000/detect';

// เมื่อเลือกไฟล์
imageInput.addEventListener('change', function(e) {
    const file = e.target.files[0];
    
    if (file) {
        // ตรวจสอบว่าเป็นไฟล์รูปภาพหรือไม่
        if (!file.type.startsWith('image/')) {
            showError('กรุณาเลือกไฟล์รูปภาพเท่านั้น (JPG, PNG, JPEG)');
            return;
        }
        
        // แสดงภาพตัวอย่าง
        const reader = new FileReader();
        reader.onload = function(event) {
            previewImage.src = event.target.result;
            previewSection.style.display = 'block';
            resultSection.style.display = 'none';
            errorSection.style.display = 'none';
            
            // เลื่อนหน้าจอไปที่ภาพตัวอย่าง
            previewSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        };
        reader.readAsDataURL(file);
    }
});

// Drag and Drop
uploadBox.addEventListener('dragover', function(e) {
    e.preventDefault();
    uploadBox.style.borderColor = '#764ba2';
    uploadBox.style.background = '#f0f2ff';
});

uploadBox.addEventListener('dragleave', function(e) {
    e.preventDefault();
    uploadBox.style.borderColor = '#667eea';
    uploadBox.style.background = '#f8f9ff';
});

uploadBox.addEventListener('drop', function(e) {
    e.preventDefault();
    uploadBox.style.borderColor = '#667eea';
    uploadBox.style.background = '#f8f9ff';
    
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
        imageInput.files = e.dataTransfer.files;
        imageInput.dispatchEvent(new Event('change'));
    }
});

// คลิกที่กล่องอัปโหลด
uploadBox.addEventListener('click', function() {
    imageInput.click();
});

// ฟังก์ชันนับเหรียญ
async function detectCoins() {
    const file = imageInput.files[0];
    
    if (!file) {
        showError('กรุณาเลือกรูปภาพก่อน');
        return;
    }
    
    // แสดงสถานะกำลังโหลด
    const btnText = document.getElementById('btnText');
    const btnLoading = document.getElementById('btnLoading');
    const btnDetect = document.querySelector('.btn-detect');
    
    btnText.style.display = 'none';
    btnLoading.style.display = 'inline-block';
    btnDetect.disabled = true;
    
    // ซ่อนผลลัพธ์เดิม
    resultSection.style.display = 'none';
    errorSection.style.display = 'none';
    
    // เตรียมข้อมูลส่ง
    const formData = new FormData();
    formData.append('image', file);
    
    try {
        console.log('กำลังส่งรูปไปที่ Backend...');
        
        // ส่งข้อมูลไปที่ Backend
        const response = await fetch(API_URL, {
            method: 'POST',
            body: formData
        });
        
        console.log('ได้รับการตอบกลับจาก Backend');
        
        // แปลง Response เป็น JSON
        const data = await response.json();
        
        console.log('ข้อมูลที่ได้รับ:', data);
        
        // ตรวจสอบผลลัพธ์
        if (data.success) {
            // แสดงผลลัพธ์
            showResult(data.count);
        } else {
            // แสดงข้อผิดพลาด
            showError(data.error || 'เกิดข้อผิดพลาดที่ไม่ทราบสาเหตุ');
        }
        
    } catch (error) {
        console.error('Error:', error);
        showError(
            'ไม่สามารถเชื่อมต่อกับ Server ได้<br><br>' +
            'กรุณาตรวจสอบว่า:<br>' +
            '1. Backend กำลังทำงานอยู่ (python app.py)<br>' +
            '2. Server อยู่ที่ http://localhost:5000'
        );
    } finally {
        // คืนสถานะปุ่ม
        btnText.style.display = 'inline';
        btnLoading.style.display = 'none';
        btnDetect.disabled = false;
    }
}

// ฟังก์ชันแสดงผลลัพธ์
function showResult(count) {
    coinCount.textContent = count;
    resultSection.style.display = 'block';
    errorSection.style.display = 'none';
    
    // เลื่อนหน้าจอไปที่ผลลัพธ์
    resultSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
    
    // เอฟเฟกต์นับเลข
    animateCount(count);
}

// ฟังก์ชันแสดงข้อผิดพลาด
function showError(message) {
    errorMessage.innerHTML = message;
    errorSection.style.display = 'block';
    resultSection.style.display = 'none';
    
    // เลื่อนหน้าจอไปที่ข้อผิดพลาด
    errorSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

// ฟังก์ชันรีเซ็ตหน้าจอ
function resetPage() {
    imageInput.value = '';
    previewSection.style.display = 'none';
    resultSection.style.display = 'none';
    errorSection.style.display = 'none';
    
    // เลื่อนหน้าจอกลับไปด้านบน
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// เอฟเฟกต์นับเลข
function animateCount(target) {
    let current = 0;
    const increment = target / 30;
    const duration = 1000; // 1 วินาที
    const stepTime = duration / 30;
    
    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            coinCount.textContent = target;
            clearInterval(timer);
        } else {
            coinCount.textContent = Math.floor(current);
        }
    }, stepTime);
}

// เช็คสถานะ Backend เมื่อโหลดหน้าเว็บ
window.addEventListener('load', async function() {
    try {
        const response = await fetch('http://localhost:5000');
        if (response.ok) {
            console.log('✅ เชื่อมต่อ Backend สำเร็จ');
        }
    } catch (error) {
        console.warn('⚠️ ไม่สามารถเชื่อมต่อ Backend ได้ กรุณาเปิด Backend ก่อน');
    }
});