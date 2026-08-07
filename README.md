# 🌊 AquaGuard AI DeMo

**AquaGuard AI DeMo** là một hệ thống toàn diện tích hợp **Internet of Things (IoT)** và **Trí tuệ nhân tạo (AI)** nhằm mục đích giám sát, dự báo chất lượng nước và cảnh báo sớm rủi ro sức khỏe trong nuôi trồng thủy sản nước ngọt (Đặc biệt tối ưu hóa cho mô hình nuôi **Cá Lóc - Snakehead fish**).

Dự án này là Đồ án/Nghiên cứu Cấp cao (Capstone Project) bao gồm đầy đủ 4 thành phần: Hệ thống nhúng (ESP32), Trí tuệ nhân tạo (Python), Máy chủ trung gian (Spring Boot), và Ứng dụng người dùng (Web/Mobile React Native).

---

## 🌟 Tổng quan Kiến trúc Hệ thống

Hệ thống được chia làm 4 module chính chạy độc lập nhưng đồng bộ dữ liệu Real-time với nhau:

1. **`esp32_simulator/` (Lớp Cạnh - Edge IoT)**: Chịu trách nhiệm thu thập dữ liệu môi trường giả lập và điều khiển phần cứng (Còi hú, Đèn báo động).
2. **`ai_service/` (Lớp Trí tuệ nhân tạo - AI Engine)**: Xử lý dữ liệu khổng lồ từ IoT, đưa ra phán đoán rủi ro, dự báo 30-60 phút tới và giải thích nguyên nhân (Explainable AI).
3. **`backend_springboot/` (Lớp Trung gian - API Gateway)**: Đóng vai trò là cầu nối giao tiếp, định tuyến API và quản lý trạng thái luồng dữ liệu cho các ứng dụng Frontend.
4. **`frontend_web/` (Lớp Người dùng - Web & Mobile App)**: Bảng điều khiển (Dashboard) trực quan hiển thị biểu đồ thời gian thực, thông báo khẩn cấp và kết quả phân tích AI.

---

## 🛠️ Công nghệ, Ngôn ngữ & Thư viện sử dụng

### 1. Phân hệ IoT (ESP32 Simulator)
*   **Ngôn ngữ:** C++ (Arduino Core).
*   **Công cụ:** Wokwi Simulator (Tích hợp trong VS Code).
*   **Giao thức:** MQTT (Message Queuing Telemetry Transport) thông qua Broker `broker.hivemq.com`.
*   **Thư viện bắt buộc:**
    *   `WiFi.h`: Kết nối mạng ảo Wokwi.
    *   `PubSubClient.h`: Client MQTT để Publish (gửi telemetry) và Subscribe (nhận lệnh báo động).
    *   `ArduinoJson.h`: Đóng gói và giải nén dữ liệu chuẩn JSON.
*   **Thuật toán & Hàm:**
    *   Thuật toán lặp dữ liệu (vòng lặp 7 kịch bản) tự động mô phỏng môi trường thay đổi.
    *   Hàm `callback()`: Lắng nghe tín hiệu `ALARM_ON` / `ALARM_OFF` từ AI để bật/tắt còi `tone(pin, freq)`.

### 2. Phân hệ Trí tuệ Nhân tạo (AI Service)
*   **Ngôn ngữ:** Python 3.10+
*   **Framework API:** FastAPI, Uvicorn.
*   **Giao thức:** Paho MQTT (Lắng nghe liên tục dưới nền).
*   **Thư viện cài đặt (pip):**
    *   `fastapi`, `uvicorn`: Tạo RESTful API tốc độ cao.
    *   `scikit-learn`, `pandas`, `numpy`: Huấn luyện và xử lý dữ liệu Machine Learning.
    *   `joblib`: Lưu trữ và tải mô hình AI (`.pkl`).
    *   `paho-mqtt`: Giao tiếp Real-time với phần cứng ESP32.
*   **Thuật toán AI & Machine Learning:**
    *   **Phân loại rủi ro (Classification):** Sử dụng thuật toán **Random Forest Classifier** để phân loại vùng nước thành 4 cấp độ: `SAFE (0)`, `MONITOR (1)`, `DANGER (2)`, `EMERGENCY (3)`.
    *   **Dự báo (Regression):** Sử dụng **Random Forest Regressor** để tính toán tỷ lệ rủi ro suy hô hấp của cá trong 30-60 phút tới.
    *   **Explainable AI (XAI):** Thuật toán trích xuất đặc trưng (Feature Attribution) để tìm ra "Thủ phạm chính" gây nguy hiểm (VD: NH3 > 0.5, Nhiệt độ > 33 độ C).
*   **Hàm chính:** 
    *   `train_and_evaluate()`: Tự động học từ file `dataset.csv`, đánh giá độ chính xác (Accuracy, F1-Score) và xuất model.
    *   `analyzer.analyze(data)`: Nhận cục dữ liệu JSON từ IoT, chạy qua model AI để xuất ra quyết định và gửi còi báo động.

### 3. Phân hệ Backend (Spring Boot)
*   **Ngôn ngữ:** Java 17.
*   **Framework:** Spring Boot 3.x.
*   **Công cụ build:** Maven.
*   **Thư viện chính:**
    *   `spring-boot-starter-web`: Xây dựng REST API.
    *   `spring-boot-devtools`: Hot-reload.
*   **Chức năng:** Sử dụng `RestTemplate` để gọi sang AI Service, xử lý lỗi (Fallback mechanism) khi AI bị sập để bảo vệ Frontend không bị lỗi hiển thị.

### 4. Phân hệ Frontend (Web Dashboard & Mobile App)
*   **Ngôn ngữ:** JavaScript / JSX.
*   **Framework:** React.js (Vite build system).
*   **Thư viện UI/UX:** `tailwindcss` (CSS), `lucide-react` (Icon), `recharts` (Vẽ biểu đồ IoT tự động cuộn).
*   **Đóng gói Mobile:** `Capacitor` (`@capacitor/core`, `@capacitor/android`).
*   **Chức năng:** Lấy dữ liệu API 1.5 giây / lần. Kích hoạt còi hú `AudioContext` trên loa điện thoại. Cấu hình bypass Firewall bằng `adb reverse` để test Mobile.

---

## 🚀 Hướng dẫn Cài đặt & Chạy Dự án (Step-by-Step)

Để dự án chạy mượt mà, **PHẢI** khởi động các dịch vụ theo đúng thứ tự dưới đây:

### Bước 1: Khởi động Dịch vụ Trí tuệ nhân tạo (AI Service)
Dịch vụ này là trái tim của hệ thống, xử lý MQTT và Model.
1. Mở Terminal mới, di chuyển vào thư mục:
   ```bash
   cd ai_service
   ```
2. Tạo và kích hoạt môi trường ảo (Virtual Environment):
   ```bash
   python -m venv venv
   # Nếu dùng Windows:
   .\venv\Scripts\activate
   # Nếu dùng Mac/Linux:
   source venv/bin/activate
   ```
3. Cài đặt toàn bộ thư viện bắt buộc:
   ```bash
   pip install fastapi uvicorn paho-mqtt scikit-learn pandas numpy joblib
   ```
4. **(Quan trọng)** Huấn luyện mô hình AI lần đầu tiên (Chỉ làm 1 lần):
   ```bash
   python train_model.py
   ```
   *(Sẽ xuất hiện file `aquaguard_model.pkl` trong thư mục)*
5. Khởi động AI Server:
   ```bash
   uvicorn main:app --host 0.0.0.0 --port 8000
   ```

### Bước 2: Khởi động API Gateway (Spring Boot)
1. Mở một Terminal mới, di chuyển vào thư mục:
   ```bash
   cd backend_springboot
   ```
2. Chạy ứng dụng bằng Maven (Yêu cầu máy phải có Java 17 và Maven):
   ```bash
   mvn spring-boot:run
   ```
   *(Server sẽ chạy tại `http://localhost:8080`)*

### Bước 3: Khởi động Thiết bị IoT (ESP32)
1. Mở VS Code. Cài đặt tiện ích mở rộng (Extension) có tên: **Wokwi Simulator**.
2. Mở file `esp32_simulator/diagram.json`.
3. Bấm nút **Play** (Tam giác xanh) trên giao diện hoặc nhấn F1 -> `Wokwi: Start Simulator`.
4. *Lưu ý:* Để nghe được tiếng còi hú từ ESP32, bạn **phải click chuột trái** một lần vào bản vẽ mạch điện để trình duyệt cấp quyền phát âm thanh.

### Bước 4: Khởi động Bảng điều khiển (React Web Dashboard)
1. Mở một Terminal mới, di chuyển vào thư mục:
   ```bash
   cd frontend_web
   ```
2. Cài đặt thư viện Node.js:
   ```bash
   npm install
   ```
3. Khởi động Web:
   ```bash
   npm run dev
   ```
   *(Truy cập `http://localhost:5173` để xem Dashboard)*

### 📱 Mở rộng: Chạy trên Giả lập Android (LDPlayer / Android Studio)
Nếu bạn muốn build thành App Mobile (APK):
1. Đảm bảo đã chạy Web. Sau đó Build code Web:
   ```bash
   npm run build
   ```
2. Đồng bộ code sang Android Project:
   ```bash
   npx cap sync android
   ```
3. Chạy lệnh ngầm hóa cổng (Bypass Firewall) để Android gọi được API localhost của máy tính:
   ```bash
   adb reverse tcp:8080 tcp:8080
   ```
4. Mở Android Studio để cài lên máy ảo:
   ```bash
   npx cap open android
   ```
   *(Bấm Run trên Android Studio)*

---

### 🚨 Lưu ý Quan trọng cho Nhóm phát triển
*   Tuyệt đối **không chạy 2 tiến trình AI Service (`uvicorn main:app`) cùng lúc**. Do sử dụng chung kênh MQTT, việc chạy 2 tiến trình sẽ gây ra lỗi "Tiến trình ma" (Ghost Process) khiến lệnh Còi báo động Bật/Tắt chập chờn liên tục.
*   Các file `.env`, `node_modules`, `venv`, `build` đã được ignore để giữ cho Source Code Git gọn nhẹ. Khi clone về máy mới **BẮT BUỘC** phải chạy lệnh `npm install` và `pip install` lại từ đầu.

> Phát triển bởi Đội ngũ Nghiên cứu AquaGuard. 🐟💧
