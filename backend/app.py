from flask import Flask, request, jsonify
from flask_cors import CORS
import cv2
import numpy as np
from ultralytics import YOLO
import os

# สร้าง Flask App
app = Flask(__name__)

# แก้ CORS ให้อนุญาตทุก Origin
CORS(app, resources={
    r"/*": {
        "origins": "*",
        "methods": ["GET", "POST", "OPTIONS"],
        "allow_headers": ["Content-Type"]
    }
})

# โหลดโมเดล YOLO
print("=" * 50)
print("🔄 กำลังโหลดโมเดล YOLO...")

MODEL_PATH = 'model-coin.pt'  # เปลี่ยนเป็นชื่อไฟล์โมเดลของคุณ

try:
    model = YOLO(MODEL_PATH)
    print("✅ โหลดโมเดลสำเร็จ!")
    print(f"📦 ไฟล์โมเดล: {MODEL_PATH}")
except Exception as e:
    print(f"❌ โหลดโมเดลไม่สำเร็จ: {e}")
    print(f"⚠️  กรุณาตรวจสอบว่าไฟล์ {MODEL_PATH} อยู่ในโฟลเดอร์ backend")
    exit()

print("=" * 50)

# Route หน้าแรก
@app.route('/')
def home():
    return """
    <h1>🪙 Coin Detection API</h1>
    <p>✅ Server กำลังทำงาน</p>
    <p>📍 ส่งรูปมาที่: POST /detect</p>
    """

# Route สำหรับ OPTIONS (สำหรับ CORS preflight)
@app.route('/detect', methods=['OPTIONS'])
def detect_options():
    return '', 204

# Route สำหรับตรวจจับเหรียญ
@app.route('/detect', methods=['POST'])
def detect_coins():
    try:
        print("\n" + "=" * 50)
        print("📥 รับ Request ใหม่")
        
        if 'image' not in request.files:
            print("❌ ไม่พบไฟล์รูปภาพ")
            return jsonify({
                'success': False,
                'error': 'ไม่พบไฟล์รูปภาพ'
            }), 400
        
        file = request.files['image']
        
        if file.filename == '':
            print("❌ ไม่ได้เลือกไฟล์")
            return jsonify({
                'success': False,
                'error': 'ไม่ได้เลือกไฟล์'
            }), 400
        
        print(f"📄 ชื่อไฟล์: {file.filename}")
        
        # อ่านรูปภาพ
        print("🔄 กำลังอ่านรูปภาพ...")
        img_bytes = file.read()
        img_array = np.frombuffer(img_bytes, np.uint8)
        img = cv2.imdecode(img_array, cv2.IMREAD_COLOR)
        
        if img is None:
            print("❌ ไม่สามารถอ่านรูปภาพได้")
            return jsonify({
                'success': False,
                'error': 'ไม่สามารถอ่านรูปภาพได้'
            }), 400
        
        print(f"📐 ขนาดรูป: {img.shape}")
        
        # ประมวลผลด้วย YOLO
        print("🤖 กำลังประมวลผลด้วย YOLO...")
        results = model(img, verbose=False)
        
        # นับจำนวนเหรียญ
        detections = results[0].boxes
        coin_count = len(detections)
        
        print(f"✅ พบเหรียญทั้งหมด: {coin_count} เหรียญ")
        
        if coin_count > 0:
            print("📊 รายละเอียด:")
            for i, box in enumerate(detections):
                conf = float(box.conf[0])
                print(f"   เหรียญที่ {i+1}: ความมั่นใจ {conf:.2%}")
        
        print("=" * 50 + "\n")
        
        return jsonify({
            'success': True,
            'count': coin_count,
            'message': f'พบเหรียญทั้งหมด {coin_count} เหรียญ'
        })
    
    except Exception as e:
        print(f"❌ เกิดข้อผิดพลาด: {str(e)}")
        import traceback
        traceback.print_exc()
        print("=" * 50 + "\n")
        return jsonify({
            'success': False,
            'error': f'เกิดข้อผิดพลาด: {str(e)}'
        }), 500

if __name__ == '__main__':
    print("\n" + "🚀" * 25)
    print("🚀 เริ่มต้น Coin Detection Server")
    print("📍 URL: http://localhost:5000")
    print("📍 URL: http://127.0.0.1:5000")
    print("🌐 กด Ctrl+C เพื่อหยุด Server")
    print("🚀" * 25 + "\n")
    
    app.run(debug=True, port=5000, host='0.0.0.0')