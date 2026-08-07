#include <WiFi.h>
#include <PubSubClient.h>
#include <ArduinoJson.h>

// =========================================================================
// AQUAGUARD AI - ESP32 FIRMWARE CHÍNH THỨC (ĐỒNG BỘ HOÀN HẢO WOKWI & AI)
// =========================================================================

const char* ssid = "Wokwi-GUEST";
const char* password = "";

const char* mqtt_server = "broker.hivemq.com";
const int mqtt_port = 1883;
const char* mqtt_topic_data = "aquaguard_capstone_v1/sensor_data";
const char* mqtt_topic_alert = "aquaguard_capstone_v1/alerts";

WiFiClient espClient;
PubSubClient client(espClient);

// CHÂN NỐI ESP32
const int pin_temp   = 34;
const int pin_ph     = 35;
const int pin_tur    = 32;
const int pin_ec     = 33;
const int pin_wl     = 25;
const int pin_led    = 26;
const int pin_buzzer = 27;

unsigned long lastMsg = 0;
bool alarmActive = false;
unsigned long lastSirenToggle = 0;
bool sirenHigh = false;

void setup_wifi() {
  delay(10);
  Serial.println();
  Serial.print("Connecting to WiFi: ");
  Serial.println(ssid);

  WiFi.mode(WIFI_STA);
  WiFi.begin(ssid, password);

  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }

  Serial.println("");
  Serial.println("✓ WiFi Connected!");
}

void callback(char* topic, byte* payload, unsigned int length) {
  Serial.print("MQTT Received [");
  Serial.print(topic);
  Serial.print("]: ");
  
  String msg = "";
  for (int i = 0; i < length; i++) {
    msg += (char)payload[i];
  }
  Serial.println(msg);

  if (String(topic) == mqtt_topic_alert) {
    if (msg == "ALARM_ON") {
      alarmActive = true;
      digitalWrite(pin_led, HIGH);
      tone(pin_buzzer, 2400);
      Serial.println("🚨 KÍCH HOẠT CÒI HÚ VÀ ĐÈN BÁO ĐỘNG!");
    } else if (msg == "ALARM_OFF") {
      alarmActive = false;
      digitalWrite(pin_led, LOW);
      noTone(pin_buzzer);
      digitalWrite(pin_buzzer, LOW);
      Serial.println("🟢 TẮT CÒI HÚ - HỆ THỐNG AN TOÀN.");
    }
  }
}

void reconnect() {
  while (!client.connected()) {
    Serial.print("Connecting to MQTT...");
    String clientId = "AquaGuard-ESP32-Client-";
    clientId += String(random(0xffff), HEX);
    
    if (client.connect(clientId.c_str())) {
      Serial.println("Connected!");
      client.subscribe(mqtt_topic_alert);
    } else {
      Serial.print("Failed, rc=");
      Serial.print(client.state());
      Serial.println(" Retry in 3s...");
      delay(3000);
    }
  }
}

void setup() {
  Serial.begin(115200);
  
  pinMode(pin_led, OUTPUT);
  pinMode(pin_buzzer, OUTPUT);
  digitalWrite(pin_led, LOW);
  digitalWrite(pin_buzzer, LOW);

  setup_wifi();
  client.setServer(mqtt_server, mqtt_port);
  client.setCallback(callback);
}

void loop() {
  if (!client.connected()) {
    reconnect();
  }
  client.loop();

  // =========================================================================
  // BẬT/TẮT CÒI HÚ CỨU HỎA KHI CÓ TÍN HIỆU TỪ AI
  // =========================================================================
  if (alarmActive) {
    unsigned long nowSiren = millis();
    if (nowSiren - lastSirenToggle > 200) {
      lastSirenToggle = nowSiren;
      sirenHigh = !sirenHigh;
      if (sirenHigh) {
        tone(pin_buzzer, 2400);
      } else {
        tone(pin_buzzer, 1200);
      }
    }
  }

  // Dữ liệu thật từ tập dataset.csv (tích hợp trực tiếp)
  // Gồm 7 mẫu: 3 an toàn, 2 nguy hiểm, 2 an toàn để vòng lặp thấy được sự thay đổi kích hoạt còi hú
  static float real_data[7][7] = {
    // Temp, pH, Turbidity, EC, Water_Level, NH3, NO2
    {26.2, 7.11, 22.6, 312.0, 91.0, 0.055, 0.032},  // Safe
    {29.2, 7.93, 10.2, 663.0, 105.9, 0.034, 0.016}, // Safe
    {31.4, 7.33, 23.8, 673.0, 103.6, 0.070, 0.033}, // Safe
    {34.8, 8.87, 92.2, 1893.0, 41.5, 2.174, 1.624}, // Emergency (Ngộ độc)
    {34.6, 5.27, 61.8, 1060.0, 55.1, 0.453, 0.578}, // Danger (Cảnh báo)
    {27.0, 8.08, 31.8, 434.0, 104.2, 0.053, 0.016}, // Safe
    {30.2, 7.87, 13.2, 514.0, 101.5, 0.029, 0.045}  // Safe
  };
  
  static int currentIndex = 0;

  // Gửi telemetry định kỳ 2.5s (chậm lại một chút để dễ quan sát thay đổi)
  unsigned long now = millis();
  if (now - lastMsg > 2500) {
    lastMsg = now;

    // Lấy dòng dữ liệu thật hiện tại
    float temp = real_data[currentIndex][0];
    float ph   = real_data[currentIndex][1];
    float tur  = real_data[currentIndex][2];
    float ec   = real_data[currentIndex][3];
    float wl   = real_data[currentIndex][4];
    float nh3  = real_data[currentIndex][5];
    float no2  = real_data[currentIndex][6];

    // Chuyển sang dòng tiếp theo, lặp lại khi hết
    currentIndex = (currentIndex + 1) % 7;

    StaticJsonDocument<300> doc;
    doc["temperature"] = round(temp * 10.0) / 10.0;
    doc["ph"]          = round(ph * 100.0) / 100.0;
    doc["turbidity"]   = round(tur * 10.0) / 10.0;
    doc["ec"]          = round(ec);
    doc["water_level"] = round(wl * 10.0) / 10.0;
    doc["nh3"]         = round(nh3 * 1000.0) / 1000.0;
    doc["no2"]         = round(no2 * 1000.0) / 1000.0;

    char jsonBuffer[512];
    serializeJson(doc, jsonBuffer);

    Serial.print("ESP32 Transmitting Real Data -> MQTT: ");
    Serial.println(jsonBuffer);
    client.publish(mqtt_topic_data, jsonBuffer);
  }
}
